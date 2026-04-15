import feedparser
import requests
import sqlite3
import time
import threading
from datetime import datetime
from dotenv import load_dotenv
import os
import sys

# Anchor .env lookup to the script's own directory so it works regardless of CWD
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

# =========================
# CONFIGURATION
# =========================
TELEGRAM_TOKEN = os.getenv("TELEGRAM_TOKEN")
_raw_admin_id = os.getenv("ADMIN_CHAT_ID")

if not TELEGRAM_TOKEN or not _raw_admin_id:
    print("ERROR: TELEGRAM_TOKEN and ADMIN_CHAT_ID must be set in your .env file.")
    print("Copy .env.example to .env and fill in your credentials.")
    sys.exit(1)

ADMIN_CHAT_ID = int(_raw_admin_id)
CHECK_INTERVAL = 900  # 15 minutes

KEYWORDS_INCLUDE = [
    "content", "social", "community", "growth",
    "marketing", "twitter", "discord", "web3", "crypto", "nft", "DeFi",
    "community manager", "moderator", "social media manager", "social media intern", "BD"
]

KEYWORDS_EXCLUDE = [
    # Engineering
    "engineer", "developer", "solidity", "rust", "backend", "frontend",
    "fullstack", "full-stack", "full stack", "blockchain dev",
    # Programming languages
    "python", "javascript", "typescript", "golang", "c++", "java",
    # Technical roles
    "devops", "infrastructure", "security researcher", "smart contract",
    "protocol", "auditor", "data scientist", "machine learning", "ai engineer",
    "qa", "quality assurance", "site reliability", "cloud engineer",
    # Design (remove these 2 lines if you want design roles included)
    "ui/ux", "product designer", "graphic designer"
]

FEEDS = [
    # Original feeds
    "https://cryptojobslist.com/rss",
    "https://web3.career/rss",
    "https://jobs3.io/rss",
    "https://cryptocurrencyjobs.co/rss",
    "https://remote3.co/rss",
    "https://jobs.ashbyhq.com/rss",
    "https://boards.greenhouse.io/embed/job_board?for=chainalysis&format=rss",
    "https://boards.greenhouse.io/embed/job_board?for=consensys&format=rss",
    "https://jobs.lever.co/coinbase?mode=xml",
    "https://jobs.lever.co/kraken?mode=xml",
    # New feeds
    "https://remotive.com/remote-jobs/rss/marketing",
    "https://weworkremotely.com/categories/remote-sales-and-marketing-jobs.rss",
    "https://jobicy.com/feed/",
    "https://myweb3jobs.com/feed/",
]

# =========================
# DATABASE SETUP
# =========================
db_lock = threading.Lock()
conn = sqlite3.connect(os.path.join(BASE_DIR, "jobs.db"), check_same_thread=False)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS jobs (
    link TEXT PRIMARY KEY,
    title TEXT,
    date TEXT
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    chat_id INTEGER PRIMARY KEY,
    username TEXT,
    status TEXT DEFAULT 'pending',
    joined_date TEXT
)
""")

conn.commit()

# =========================
# TELEGRAM FUNCTIONS
# =========================
def send_telegram(chat_id, message):
    url = f"https://api.telegram.org/bot{TELEGRAM_TOKEN}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": message,
        "parse_mode": "Markdown"
    }
    for attempt in range(3):
        try:
            r = requests.post(url, data=payload, timeout=15)
            if r.status_code == 200:
                return True
            elif r.status_code == 429:
                # Rate limited — back off
                retry_after = r.json().get("parameters", {}).get("retry_after", 5)
                print(f"Rate limited. Retrying after {retry_after}s...")
                time.sleep(retry_after)
        except Exception as e:
            print(f"Telegram attempt {attempt+1} failed: {e}")
            time.sleep(5)
    return False

def send_to_all_approved(message):
    with db_lock:
        cursor.execute("SELECT chat_id FROM users WHERE status = 'approved'")
        approved_users = cursor.fetchall()
    for (chat_id,) in approved_users:
        send_telegram(chat_id, message)
        time.sleep(0.05)  # Small delay to avoid Telegram flood limits

# =========================
# USER MANAGEMENT
# =========================
def user_exists(chat_id):
    with db_lock:
        cursor.execute("SELECT 1 FROM users WHERE chat_id = ?", (chat_id,))
        return cursor.fetchone() is not None

def get_user_status(chat_id):
    with db_lock:
        cursor.execute("SELECT status FROM users WHERE chat_id = ?", (chat_id,))
        result = cursor.fetchone()
    return result[0] if result else None

def add_user(chat_id, username):
    with db_lock:
        cursor.execute(
            "INSERT OR IGNORE INTO users (chat_id, username, status, joined_date) VALUES (?, ?, 'pending', ?)",
            (chat_id, username, datetime.now().isoformat())
        )
        conn.commit()

def approve_user(chat_id):
    with db_lock:
        cursor.execute("UPDATE users SET status = 'approved' WHERE chat_id = ?", (chat_id,))
        conn.commit()

def reject_user(chat_id):
    with db_lock:
        cursor.execute("UPDATE users SET status = 'rejected' WHERE chat_id = ?", (chat_id,))
        conn.commit()

def stop_user(chat_id):
    with db_lock:
        cursor.execute("UPDATE users SET status = 'stopped' WHERE chat_id = ?", (chat_id,))
        conn.commit()

# =========================
# FILTERING LOGIC
# =========================
def is_relevant(text):
    text = text.lower()
    include_match = any(k in text for k in KEYWORDS_INCLUDE)
    exclude_match = any(k in text for k in KEYWORDS_EXCLUDE)
    return include_match and not exclude_match

# =========================
# SCORING SYSTEM
# =========================
def score_job(text):
    text = text.lower()
    score = 0
    if "community manager" in text: score += 3
    if "social media manager" in text: score += 3
    if "content" in text: score += 2
    if "marketing" in text: score += 2
    if "web3" in text: score += 1
    if "crypto" in text: score += 1
    if "remote" in text: score += 1
    return score

# =========================
# TIER CLASSIFICATION
# =========================
def classify_tier(text, score):
    text = text.lower()
    if (
        score >= 4 or
        "community manager" in text or
        "social media manager" in text or
        "content lead" in text
    ):
        return "HOT"
    elif score >= 2:
        return "NORMAL"
    return None

# =========================
# FORMAT MESSAGE
# =========================
def format_message(title, link, score, tier):
    emoji = "🔥" if tier == "HOT" else "🟡"
    return f"""{emoji} *{tier} Web3 Job Alert*

*{title}*

⭐ Score: {score}
🔗 Apply: {link}

🕐 {datetime.now().strftime("%Y-%m-%d %H:%M")}
"""

# =========================
# DUPLICATE CHECK
# =========================
def job_exists(link):
    with db_lock:
        cursor.execute("SELECT 1 FROM jobs WHERE link = ?", (link,))
        return cursor.fetchone() is not None

def save_job(title, link):
    with db_lock:
        cursor.execute(
            "INSERT OR IGNORE INTO jobs (link, title, date) VALUES (?, ?, ?)",
            (link, title, datetime.now().isoformat())
        )
        conn.commit()

# =========================
# TELEGRAM BOT LISTENER
# =========================
last_update_id = None

def listen_for_commands():
    global last_update_id
    print("👂 Listening for Telegram commands...")

    while True:
        try:
            url = f"https://api.telegram.org/bot{TELEGRAM_TOKEN}/getUpdates"
            params = {"timeout": 30, "offset": last_update_id}
            r = requests.get(url, params=params, timeout=35)
            data = r.json()

            if not data.get("ok"):
                time.sleep(5)
                continue

            for update in data.get("result", []):
                last_update_id = update["update_id"] + 1
                message = update.get("message", {})
                text = message.get("text", "")
                chat = message.get("chat", {})
                chat_id = chat.get("id")
                username = chat.get("username", chat.get("first_name", "Unknown"))

                if not text or not chat_id:
                    continue

                # /start command
                if text.strip() == "/start":
                    if chat_id == ADMIN_CHAT_ID:
                        send_telegram(chat_id, "🤖 Welcome back Admin! Your bot is running.")
                    elif user_exists(chat_id):
                        status = get_user_status(chat_id)
                        if status == "approved":
                            send_telegram(chat_id, "✅ You're already approved and receiving job alerts!")
                        elif status == "pending":
                            send_telegram(chat_id, "⏳ Your request is still pending admin approval.")
                        elif status == "stopped":
                            with db_lock:
                                cursor.execute("UPDATE users SET status = 'pending' WHERE chat_id = ?", (chat_id,))
                                conn.commit()
                            send_telegram(chat_id, "👋 Your re-request has been sent to the admin. Hang tight!")
                            send_telegram(ADMIN_CHAT_ID, f"""🔔 *Re-request from Existing User*

👤 Name: {username}
🪪 Chat ID: `{chat_id}`

To approve: `/approve {chat_id}`
To reject: `/reject {chat_id}`""")
                        elif status == "rejected":
                            send_telegram(chat_id, "❌ Your request was previously rejected.")
                    else:
                        add_user(chat_id, username)
                        send_telegram(chat_id, "👋 Hi! Your request to receive Web3 job alerts has been sent. Hang tight!")
                        # Notify admin
                        send_telegram(ADMIN_CHAT_ID, f"""🔔 *New User Request*

👤 Name: {username}
🪪 Chat ID: `{chat_id}`

To approve: `/approve {chat_id}`
To reject: `/reject {chat_id}`""")

                # /approve command (admin only)
                elif text.startswith("/approve") and chat_id == ADMIN_CHAT_ID:
                    parts = text.strip().split()
                    if len(parts) == 2:
                        try:
                            target_id = int(parts[1])
                            approve_user(target_id)
                            send_telegram(ADMIN_CHAT_ID, f"✅ User `{target_id}` has been approved.")
                            send_telegram(target_id, "🎉 You've been approved! You'll now receive Web3 job alerts.")
                        except ValueError:
                            send_telegram(ADMIN_CHAT_ID, "❌ Invalid Chat ID. Usage: `/approve 123456789`")
                    else:
                        send_telegram(ADMIN_CHAT_ID, "❌ Usage: `/approve 123456789`")

                # /reject command (admin only)
                elif text.startswith("/reject") and chat_id == ADMIN_CHAT_ID:
                    parts = text.strip().split()
                    if len(parts) == 2:
                        try:
                            target_id = int(parts[1])
                            reject_user(target_id)
                            send_telegram(ADMIN_CHAT_ID, f"🚫 User `{target_id}` has been rejected.")
                            send_telegram(target_id, "❌ Your request to receive job alerts was not approved.")
                        except ValueError:
                            send_telegram(ADMIN_CHAT_ID, "❌ Invalid Chat ID. Usage: `/reject 123456789`")
                    else:
                        send_telegram(ADMIN_CHAT_ID, "❌ Usage: `/reject 123456789`")

                # /stop command
                elif text.strip() == "/stop":
                    if user_exists(chat_id):
                        stop_user(chat_id)
                        send_telegram(chat_id, "🔴 You've been unsubscribed. You won't receive alerts anymore.")
                    else:
                        send_telegram(chat_id, "ℹ️ You weren't subscribed to any alerts.")

                # /users command (admin only)
                elif text.strip() == "/users" and chat_id == ADMIN_CHAT_ID:
                    with db_lock:
                        cursor.execute("SELECT chat_id, username, status, joined_date FROM users")
                        all_users = cursor.fetchall()
                    if not all_users:
                        send_telegram(ADMIN_CHAT_ID, "No users yet.")
                    else:
                        msg = "👥 *All Users:*\n\n"
                        for u in all_users:
                            msg += f"👤 {u[1]} | ID: `{u[0]}` | Status: {u[2]}\n"
                        send_telegram(ADMIN_CHAT_ID, msg)

                # /stats command (admin only)
                elif text.strip() == "/stats" and chat_id == ADMIN_CHAT_ID:
                    with db_lock:
                        cursor.execute("SELECT COUNT(*) FROM users WHERE status = 'approved'")
                        approved = cursor.fetchone()[0]
                        cursor.execute("SELECT COUNT(*) FROM users WHERE status = 'pending'")
                        pending = cursor.fetchone()[0]
                        cursor.execute("SELECT COUNT(*) FROM jobs")
                        total_jobs = cursor.fetchone()[0]
                    send_telegram(ADMIN_CHAT_ID, f"""📊 *Bot Stats*

✅ Approved users: {approved}
⏳ Pending requests: {pending}
💼 Jobs tracked: {total_jobs}""")

        except Exception as e:
            print(f"Listener error: {e}")
            time.sleep(5)

# =========================
# MAIN JOB CHECKER
# =========================
def check_jobs():
    print(f"\n🔍 Checking jobs at {datetime.now()}")

    for feed_url in FEEDS:
        try:
            feed = feedparser.parse(feed_url)

            for entry in feed.entries[:20]:
                title = entry.get("title", "")
                summary = entry.get("summary", "")
                link = entry.get("link", "")

                if not link:
                    continue

                combined_text = f"{title} {summary}"

                if job_exists(link):
                    continue

                if is_relevant(combined_text):
                    score = score_job(combined_text)
                    tier = classify_tier(combined_text, score)

                    if tier:
                        message = format_message(title, link, score, tier)
                        send_to_all_approved(message)
                        print(f"✅ {tier}: {title}")
                        save_job(title, link)  # Fixed: only save if tier matched
                    else:
                        save_job(title, link)  # Still mark as seen to avoid rechecking
                else:
                    save_job(title, link)  # Mark irrelevant jobs as seen too

        except Exception as e:
            print(f"Feed Error ({feed_url}): {e}")

# =========================
# LOOP RUNNER
# =========================
def run():
    print("🚀 Job Automation Started...")
    print(f"🔑 Admin Chat ID: {ADMIN_CHAT_ID}")

    # Start command listener in background thread
    listener_thread = threading.Thread(target=listen_for_commands, daemon=True)
    listener_thread.start()

    while True:
        check_jobs()
        print(f"⏳ Sleeping for {CHECK_INTERVAL / 60} minutes...\n")
        time.sleep(CHECK_INTERVAL)

# =========================
# ENTRY POINT
# =========================
if __name__ == "__main__":
    run()
