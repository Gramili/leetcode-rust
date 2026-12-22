SELECT w1.id
FROM Weather AS w1
JOIN Weather AS w2
  -- Juče po kalendaru, a ne prethodni red tabele.
  ON w2.recordDate = w1.recordDate - INTERVAL 1 DAY
WHERE w1.temperature > w2.temperature;
