import requests
import json

api = "https://api.data.gov/ed/collegescorecard/v1/schools?api_key=rfr01Z1yScjyejvro1wAe5iAH0qdavjCSyP4btPT&fields=school.name,location.lat,location.lon,school.school_url,school.address,school.city,school.state,school.zip&per_page=100&page="


schools = []
for page in range(66):
  response = requests.get(api + str(page))
  if response.status_code == 200:
    data = response.json()
    schools.extend(data["results"])
  print("got response for page", page, response.status_code)

import csv

to_csv = [["Name", "URL", "Address", "City", "State", "Zip Code", "Latitude", "Longitude"]]
for school in schools:
  to_csv.append([])
  to_csv[-1].extend([school["school.name"],
                     school["school.school_url"],
                     school["school.address"],
                     school["school.city"],
                     school["school.state"],
                     school["school.zip"],
                     school["location.lat"],
                     school["location.lon"]])
  print("added school", to_csv[-1][0], "to csv")

with open("university_data.csv", 'w', newline='') as csvfile:
    # Create a csv.writer object
    csv_writer = csv.writer(csvfile)

    # Write all rows from your data list
    csv_writer.writerows(to_csv)

print("done")

