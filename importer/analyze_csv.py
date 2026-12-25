import csv
import urllib.request
from collections import defaultdict
from datetime import datetime

CSV_URL = "https://docs.google.com/spreadsheets/d/17tg5B1KewKy6khCKqIcUc-s8dcbr5ugDN1pW_F8msoY/export?format=csv"

response = urllib.request.urlopen(CSV_URL)
content = response.read().decode("utf-8")

reader = csv.DictReader(content.splitlines())

rows = list(reader)

# Total records
print("Total records:", len(rows))

# Unique stocks
symbols = set(row["symbol"] for row in rows)
print("Unique stocks:", len(symbols))
print("Stock symbols:", sorted(symbols))

# Date range
dates = sorted(set(row["date"] for row in rows))
print("First date:", dates[0] if dates else "No dates")
print("Last date:", dates[-1] if dates else "No dates")

# Count records for each stock
stock_counts = defaultdict(int)

for row in rows:
    stock_counts[row["symbol"]] += 1

print("\nRecords per stock:")

for symbol, count in sorted(stock_counts.items()):
    print(symbol, ":", count)

# Find duplicate stock/date combinations
duplicate_groups = defaultdict(list)

for row in rows:
    key = (row["symbol"], row["date"])
    duplicate_groups[key].append(row)

exact_duplicates = 0
conflicting_duplicates = 0

for key, group in duplicate_groups.items():
    if len(group) > 1:
        unique_records = {
            tuple(sorted(row.items()))
            for row in group
        }

        if len(unique_records) == 1:
            exact_duplicates += len(group) - 1
        else:
            conflicting_duplicates += 1

            print("\nCONFLICTING RECORD:")
            print("Stock and date:", key)

            for row in group:
                print(row)

print("\nINVALID DATES:")

for row in rows:
    try:
        datetime.strptime(row["date"], "%Y-%m-%d")
    except ValueError:
        print(row)                
print("\nDuplicate analysis:")
print("Exact duplicate extra rows:", exact_duplicates)
print("Conflicting stock/date groups:", conflicting_duplicates)