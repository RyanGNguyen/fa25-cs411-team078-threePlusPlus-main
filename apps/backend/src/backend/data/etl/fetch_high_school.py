import pandas as pd

file = ''
df = pd.read_csv(file)
df = df.sample(n=1000, random_state=42)
df = df[['SCH_NAME', 'LSTREET1', 'LCITY', 'ST', 'LZIP']]


df = df.rename(columns={
    'SCH_NAME': 'school_name',
    'LSTREET1': 'street',
    'LCITY': 'city',
    'ST': 'state',
    'LZIP': 'zip_code'
})

df['zip_code'] = df['zip_code'].astype(str).str.zfill(5)
df.to_csv("hich_school.csv", index=False)