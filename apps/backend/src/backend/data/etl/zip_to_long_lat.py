import pandas as pd

file = ''
df = pd.read_csv(file)
df['Zip'] = df['Zip'].astype(str).str.zfill(5)
df = df[['Zip', 'Latitude', 'Longitude']]

df.to_csv('zip_to_lat_long.csv', index=False)