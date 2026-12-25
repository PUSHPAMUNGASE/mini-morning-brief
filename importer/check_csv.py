import csv

CSV_URL = "https://docs.google.com/spreadsheets/d/17tg5B1KewKy6khCKqIcUc-s8dcbr5ugDN1pW_F8msoY/export?format=csv"

import urllib.request

try:
    response = urllib.request.urlopen(CSV_URL)

    content = response.read().decode("utf-8")

    reader = csv.DictReader(content.splitlines())

    print("CSV Headers:")
    print(reader.fieldnames)

    print("\nFirst 5 rows:")

    for index, row in enumerate(reader):
        if index == 5:
            break
        print(row)

except Exception as error:
    print("Error reading CSV:", error)