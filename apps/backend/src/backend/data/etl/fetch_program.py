import requests
import json
import time

api = "https://api.data.gov/ed/collegescorecard/v1/schools?api_key=rfr01Z1yScjyejvro1wAe5iAH0qdavjCSyP4btPT&fields=programs.cip_4_digit.title,programs.cip_4_digit.school.name,programs.cip_4_digit.credential.title&per_page=100&page="


programs = []
for page in range(66):
  response = requests.get(api + str(page))
  while response.status_code != 200:
    time.sleep(3)
    print("retrying page", page)
    response = requests.get(api + str(page))
  
  data = response.json()
  for school in data["results"]:
    if len(school) == 0:
      continue
    programs.extend(school["latest.programs.cip_4_digit"])
  print("got response for page", page, response.status_code)

import csv

to_csv = [["Name", "School", "Level"]]
for program in programs:
  to_csv.append([])
  to_csv[-1].extend([program["title"],
                     program["school"]["name"],
                     program["credential"]["title"]])

with open("program_data.csv", 'w', newline='') as csvfile:
    # Create a csv.writer object
    csv_writer = csv.writer(csvfile)

    # Write all rows from your data list
    csv_writer.writerows(to_csv)

print("done")


