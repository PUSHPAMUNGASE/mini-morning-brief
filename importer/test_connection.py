import psycopg

try:
    connection = psycopg.connect(
        host="localhost",
        port=5432,
        dbname="mini_morning_brief",
        user="postgres",
        password="root"
    )

    print("Database connected successfully!")

    connection.close()

except Exception as error:
    print("Database connection failed:", error)