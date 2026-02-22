import pandas as pd

# Clean Weather
weather = pd.read_csv('data/university_weather_data.csv')
weather['fall_avg_temperature'] = weather['fall_avg_temperature'].round(1)
weather['spring_avg_temperature'] = weather['spring_avg_temperature'].round(1)
weather['fall_avg_humidity'] = weather['fall_avg_humidity'].round(2)
weather['spring_avg_humidity'] = weather['spring_avg_humidity'].round(2)

# Modify Weather Keys
university = pd.read_csv('data/university_data.csv')
merged = pd.merge(weather, university, left_on='university_name', right_on='Name', how='inner')
col_names = ['Latitude','Longitude','fall_avg_temperature','spring_avg_temperature','fall_avg_humidity', 'spring_avg_humidity']
merged[col_names].to_csv('data/new_weather.csv', index=False)

