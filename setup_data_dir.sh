#! /bin/bash

dirs=('plans' 'lists' 'seats')

for dir in "${dirs[@]}"
do
  mkdir -p data/$dir
  mkdir -p data/_bin/$dir
done

echo '{}' > data/meta.json
