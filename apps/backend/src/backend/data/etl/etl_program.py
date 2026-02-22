import pandas as pd
from ...db.connection import getconn
import aiomysql
import os
import random
import asyncio

def get_common_universities(programs: pd.DataFrame, universities: pd.DataFrame) -> list[str]:
    return set(programs['School']).intersection(set(universities['Name']))

async def get_university_ids(names: list[str]) -> dict[str, int]:
    """
    Returns a dictionary mapping university_name -> university_id
    """
    async with await getconn() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cursor:
            sql = "SELECT university_id, university_name FROM University WHERE university_name IN %s"
            await cursor.execute(sql, [tuple(names)])
            results = await cursor.fetchall()
            # Map name -> id
            return {row["university_name"]: row["university_id"] for row in results}


def generate_program_data(university_id: int, department: str, program_name: str, degree_type: str) -> dict:
    return {
        "university_id": university_id,
        "department": department,
        "program_name": program_name,
        "degree_type": degree_type,
        "tuition": round(random.uniform(20000, 80000), 2),
        "GPA": round(random.uniform(2.5, 4.0), 2),
        "SAT": random.randint(1000, 1600),
        "ACT": random.randint(20, 36),
        "LSAT": random.choice([None, random.randint(140, 180)]),
        "MCAT": random.choice([None, random.randint(472, 528)]),
        "GMAT": random.choice([None, random.randint(200, 800)]),
        "DAT": random.choice([None, random.randint(15, 30)]),
        "recommendation_letter": random.randint(1, 3),
    }

async def insert_programs(programs: list[dict]):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            sql = """
            INSERT INTO Academic_Program 
            (university_id, department, program_name, degree_type, tuition, GPA, SAT, ACT, LSAT, MCAT, GMAT, DAT, recommendation_letter)
            VALUES (%(university_id)s, %(department)s, %(program_name)s, %(degree_type)s, %(tuition)s, %(GPA)s, %(SAT)s, %(ACT)s, %(LSAT)s, %(MCAT)s, %(GMAT)s, %(DAT)s, %(recommendation_letter)s)
            """
            await cursor.executemany(sql, programs)

async def main():
    # Filter
    path = os.getcwd() + '/raw'
    program = pd.read_csv(path + '/program_data.csv')
    universities = pd.read_csv(path + '/university_data.csv')
    common_universities = get_common_universities(program, universities)
    
    # # Filter out programs that don't align
    program = program[program['School'].isin(common_universities)]
    
    # Map school names to university IDs
    university_map = await get_university_ids(common_universities)

    # Prepare program data
    # Could totally be optimized with pandas map functions but whatever
    program_records = []
    for _, row in program.iterrows():
        uni_id = university_map.get(row['School'])
        if uni_id:
            program_records.append(
                generate_program_data(
                    university_id=uni_id,
                    department=row['Name'].capitalize() + " Dept",
                    program_name=row['Name'],
                    degree_type=row['Level']
                )
            )

    # Insert into database
    await insert_programs(program_records)

async def fetch_programs(limit: int = 20):
    async with await getconn() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cursor:
            await cursor.execute("SELECT * FROM Academic_Program LIMIT %s", limit)
            return await cursor.fetchall()

programs = asyncio.run(fetch_programs(50))
df = pd.DataFrame(programs)
