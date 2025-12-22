import pandas as pd
import pymysql

# CSV 읽기
df = pd.read_csv("데이터삽입용.csv")

# NaN → None 변환 (MySQL용)
df = df.where(pd.notnull(df), None)

# MySQL 연결
conn = pymysql.connect(
    host="localhost",
    user="root",
    password="mysqlbig",
    database="koreanize_v2",
    charset="utf8mb4"
)

cursor = conn.cursor()

sql = """
INSERT INTO places (name, address, image, category_id)
VALUES (%s, %s, %s, %s)
"""

for _, row in df.iterrows():
    # category_id 방어 (NULL이면 기본값 1)
    category_id = row['카테고리']
    if category_id is None:
        category_id = 1

    cursor.execute(sql, (
        row['상호명'],
        row['도로명주소'],
        row['이미지url'],
        category_id
    ))

conn.commit()
conn.close()
