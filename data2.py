import pandas as pd
import pymysql

# 1. 파일 및 DB 설정
csv_file_path = '콘랩데이터.csv'  # 이전 단계에서 저장된 파일명
db_config = {
    'host': 'localhost',
    'user': 'root',      
    'password': 'mysqlbig',  
    'db': 'koreanize_v2',
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor
}

# 2. CSV 파일 읽기
try:
    # 이전 단계에서 utf-8-sig로 저장했으므로 해당 인코딩 사용
    df = pd.read_csv(csv_file_path, encoding='utf-8-sig')
except Exception as e:
    print(f"CSV 파일을 읽는 중 오류 발생: {e}")
    exit()

# 3. 데이터베이스 연결 및 삽입
connection = pymysql.connect(**db_config)

try:
    with connection.cursor() as cursor:
        # SQL 쿼리 작성 (id는 AUTO_INCREMENT이므로 제외)
        sql = """
        INSERT INTO places (name, address, image, content, category_id)
        VALUES (%s, %s, %s, %s, %s)
        """
        
        # 삽입할 데이터 리스트 준비 (NaN 값은 None으로 변환하여 MySQL NULL로 입력)
        # CSV 컬럼명: 명칭, 주소, 이미지, 개요, 카테고리
        data_to_insert = [
            (
                row['명칭'], 
                row['주소'], 
                row['이미지'] if pd.notna(row['이미지']) else None, 
                row['개요'] if pd.notna(row['개요']) else None, 
                row['카테고리']
            ) 
            for _, row in df.iterrows()
        ]
        
        # 대량 삽입 실행
        cursor.executemany(sql, data_to_insert)
        
    # 변경사항 저장
    connection.commit()
    print(f"✅ 성공: {len(data_to_insert)}개의 데이터가 places 테이블에 삽입되었습니다.")

except Exception as e:
    # 에러 발생 시 롤백
    connection.rollback()
    print(f"❌ 오류 발생: {e}")

finally:
    connection.close()