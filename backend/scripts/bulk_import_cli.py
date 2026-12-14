"""
ASTRA High-Performance Bulk Ingestion Engine
Allows batch importing 15,000+ students, faculty, and university leadership
directly into the isolated multi-tenant database.

Usage:
  python scripts/bulk_import_cli.py --file students.csv --type STUDENTS --tenant IU001
  python scripts/bulk_import_cli.py --file faculty.csv --type FACULTY --tenant IU001
  python scripts/bulk_import_cli.py --file leadership.csv --type LEADERSHIP --tenant IU001
"""

import sys
import os
import csv
import argparse
import asyncio
import time
from typing import List, Dict, Any

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.database import AsyncSessionLocal
from app.core.security import get_password_hash
from app.models.user import User, UserRole

ROLE_MAP = {r.value: r.value for r in UserRole}

async def run_bulk_import(csv_path: str, import_type: str, tenant_id: str, batch_size: int = 1000):
    if not os.path.exists(csv_path):
        print(f"[ERROR] File not found: {csv_path}")
        return

    print(f"\n========================================================")
    print(f"🚀 ASTRA Bulk Ingestion Engine")
    print(f"📁 Source: {csv_path}")
    print(f"🏢 Tenant: {tenant_id} | Category: {import_type.upper()}")
    print(f"⚡ Batch Commit Size: {batch_size} rows")
    print(f"========================================================\n")

    start_time = time.time()
    default_pwd_hash = get_password_hash("Astra@2026")

    with open(csv_path, mode="r", encoding="utf-8-sig", errors="replace") as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    total_rows = len(rows)
    print(f"📊 Total Rows Detected: {total_rows:,}")

    async with AsyncSessionLocal() as session:
        batch_users = []
        enrolled_count = 0
        skipped_count = 0

        for idx, row in enumerate(rows, start=1):
            norm = {k.strip().lower().replace(" ", "_"): v.strip() for k, v in row.items() if k}
            email = norm.get("email")
            name = norm.get("name") or norm.get("full_name") or f"Member {idx}"
            identifier = (
                norm.get("enrollment_number")
                or norm.get("enrollment_no")
                or norm.get("institutional_id")
                or norm.get("id")
            )

            if not email:
                skipped_count += 1
                continue

            # Determine role
            if norm.get("role"):
                cand = norm["role"].upper()
                role = ROLE_MAP.get(cand, UserRole.STUDENT.value if import_type.upper() == "STUDENTS" else UserRole.FACULTY.value)
            elif import_type.upper() == "STUDENTS":
                role = UserRole.STUDENT.value
            else:
                role = UserRole.FACULTY.value

            dept_id = norm.get("department_id")

            # Rich metadata structure
            meta = {
                "batch": norm.get("batch") or norm.get("batch_year", "2023-2027"),
                "year": int(norm.get("year", 3)) if norm.get("year", "").isdigit() else 3,
                "semester": int(norm.get("semester", 6)) if norm.get("semester", "").isdigit() else 6,
                "group": norm.get("group", "DSAI"),
                "section": norm.get("section", "A"),
                "programme_code": norm.get("programme_code") or norm.get("programme", "BTECH_CSE"),
                "specialization_code": norm.get("specialization_code") or norm.get("specialization", "AI_ML"),
                "designation": norm.get("designation") or norm.get("title", ""),
                "office": norm.get("office", ""),
                "phone": norm.get("phone", ""),
                "import_source": "bulk_cli_fast_loader",
            }
            # Append other custom columns
            for k, v in norm.items():
                if k not in ["email", "name", "full_name", "enrollment_number", "enrollment_no", "id", "institutional_id", "role", "department_id"]:
                    meta[k] = v

            user = User(
                email=email.lower(),
                hashed_password=default_pwd_hash,
                full_name=name,
                role=role,
                enrollment_number=identifier if role == UserRole.STUDENT.value else None,
                institutional_id=identifier,
                tenant_id=tenant_id,
                department_id=dept_id,
                is_active=True,
                user_metadata=meta,
            )
            batch_users.append(user)
            enrolled_count += 1

            if len(batch_users) >= batch_size:
                session.add_all(batch_users)
                await session.commit()
                batch_users = []
                print(f"  ⚡ Ingested {enrolled_count:,} / {total_rows:,} records...")

        if batch_users:
            session.add_all(batch_users)
            await session.commit()

    duration = time.time() - start_time
    rate = enrolled_count / duration if duration > 0 else 0
    print(f"\n========================================================")
    print(f"✅ Ingestion Complete!")
    print(f"   • Successfully Enrolled: {enrolled_count:,}")
    print(f"   • Skipped Rows (No Email): {skipped_count}")
    print(f"   • Elapsed Time: {duration:.2f}s ({rate:.0f} users/sec)")
    print(f"========================================================\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="ASTRA CLI Bulk Ingestion Tool")
    parser.add_argument("--file", required=True, help="Path to CSV file")
    parser.add_argument("--type", choices=["STUDENTS", "FACULTY", "LEADERSHIP"], default="STUDENTS", help="Category type")
    parser.add_argument("--tenant", default="IU001", help="Tenant ID (e.g. IU001)")
    parser.add_argument("--batch", type=int, default=1000, help="Batch commit chunk size")
    args = parser.parse_args()

    asyncio.run(run_bulk_import(args.file, args.type, args.tenant, args.batch))
