import os
import csv
import urllib.request
from datetime import datetime
from decimal import Decimal, InvalidOperation
import logging
from dotenv import load_dotenv
import psycopg

os.makedirs("logs", exist_ok=True)

logging.basicConfig(
    filename="logs/import.log",
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    encoding="utf-8"
)
# Load database configuration
load_dotenv("../backend/.env")

DB_CONFIG = {
    "host": os.getenv("DB_HOST"),
    "port": os.getenv("DB_PORT"),
    "dbname": os.getenv("DB_NAME"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD")
}

CSV_URL = "https://docs.google.com/spreadsheets/d/17tg5B1KewKy6khCKqIcUc-s8dcbr5ugDN1pW_F8msoY/export?format=csv"


def validate_row(row):
    """Validate one CSV record."""

    try:
        # Validate date
        datetime.strptime(row["date"], "%Y-%m-%d")

        # Validate required text fields
        required_fields = ["symbol", "name", "sector"]

        for field in required_fields:
            if not row[field].strip():
                return False, f"Missing {field}"

        # Validate numeric values
        open_price = Decimal(row["open"])
        high_price = Decimal(row["high"])
        low_price = Decimal(row["low"])
        close_price = Decimal(row["close"])
        volume = int(row["volume"])

        prices = [open_price, high_price, low_price, close_price]

        if any(not price.is_finite() or price <= 0 for price in prices):
            return False, "Invalid price"

        if volume < 0:
            return False, "Negative volume"

        # Validate OHLC relationship
        if high_price < low_price:
            return False, "High is lower than low"

        if high_price < max(open_price, close_price):
            return False, "High is lower than open/close"

        if low_price > min(open_price, close_price):
            return False, "Low is higher than open/close"

        return True, "Valid"

    except (ValueError, InvalidOperation, KeyError):
        return False, "Invalid date or numeric value"


def remove_duplicates(rows):
    """Remove exact duplicates and conflicting stock/date records."""

    grouped = {}

    for row in rows:
        key = (row["symbol"].strip(), row["date"].strip())

        if key not in grouped:
            grouped[key] = []

        grouped[key].append(row)

    clean_rows = []
    exact_duplicates = 0
    conflicting_groups = 0

    for key, records in grouped.items():

        # Remove exact duplicate rows
        unique_records = {
            tuple(sorted(record.items())): record
            for record in records
        }

        if len(unique_records) == 1:
            clean_rows.append(next(iter(unique_records.values())))
            exact_duplicates += len(records) - 1

        else:
            conflicting_groups += 1
            print(f"Conflicting records skipped: {key}")
            
            logging.warning(
                  f"Conflicting records skipped: {key}"
            )

    print("\nDuplicate summary")
    print("Exact duplicates removed:", exact_duplicates)
    print("Conflicting groups skipped:", conflicting_groups)
    
    logging.info(
        f"Exact duplicates removed: {exact_duplicates}"
    )

    logging.warning(
        f"Conflicting groups skipped: {conflicting_groups}"
    )

    return clean_rows


def insert_data(rows):
    with psycopg.connect(**DB_CONFIG) as connection:

        with connection.cursor() as cursor:

            for row in rows:

                # Insert stock details if they don't exist
                cursor.execute(
                    """
                    INSERT INTO instruments (symbol, name, sector)
                    VALUES (%s, %s, %s)
                    ON CONFLICT (symbol) DO NOTHING
                    """,
                    (
                        row["symbol"],
                        row["name"],
                        row["sector"]
                    )
                )

                # Get the stock's database ID
                cursor.execute(
                    """
                    SELECT id FROM instruments
                    WHERE symbol = %s
                    """,
                    (row["symbol"],)
                )

                instrument_id = cursor.fetchone()[0]

                # Insert historical stock price
                cursor.execute(
                    """
                    INSERT INTO stock_prices
                    (instrument_id, date, open, high, low, close, volume)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (instrument_id, date) DO NOTHING
                    """,
                    (
                        instrument_id,
                        row["date"],
                        row["open"],
                        row["high"],
                        row["low"],
                        row["close"],
                        row["volume"]
                    )
                )

    print("Stock data inserted successfully!")


def read_csv():
    """Download and read the CSV dataset."""

    print("Downloading CSV...")

    with urllib.request.urlopen(CSV_URL, timeout=30) as response:
        content = response.read().decode("utf-8-sig")

    reader = csv.DictReader(content.splitlines())

    if not reader.fieldnames:
        raise ValueError("CSV has no header row")

    expected_columns = {
        "date", "symbol", "name", "sector",
        "open", "high", "low", "close", "volume"
    }

    if set(reader.fieldnames) != expected_columns:
        raise ValueError(f"Unexpected CSV columns: {reader.fieldnames}")

    rows = list(reader)

    print("Total CSV records:", len(rows))

    return rows

def main():
    rows = read_csv()

    # Step 1: Handle duplicates BEFORE validation
    unique_rows = remove_duplicates(rows)

    # Step 2: Validate remaining records
    valid_rows = []
    invalid_count = 0

    for row in unique_rows:
        is_valid, reason = validate_row(row)

        if is_valid:
            valid_rows.append(row)
        else:
            invalid_count += 1
            message = (
                      f"Invalid row: {row.get('symbol')} "
                      f"| {row.get('date')} | {reason}"
                      )

            print(message)
            logging.warning(message)

    print("\nFinal summary")
    print("Total CSV records:", len(rows))
    print("Invalid records:", invalid_count)
    print("Records ready for import:", len(valid_rows))
    logging.info(f"Total CSV records: {len(rows)}")
    logging.info(f"Invalid records: {invalid_count}")
    logging.info(f"Records ready for import: {len(valid_rows)}")
    insert_data(valid_rows)


if __name__ == "__main__":
    main()
