SELECT id
FROM (
  -- Uz svaki dan dopiši datum i temperaturu prethodnog merenja.
  SELECT id, recordDate, temperature,
    LAG(recordDate) OVER (ORDER BY recordDate) AS prevDate,
    LAG(temperature) OVER (ORDER BY recordDate) AS prevTemp
  FROM Weather
) AS w
-- Prethodno merenje ne mora da bude od juče.
WHERE prevDate = recordDate - INTERVAL 1 DAY
  AND temperature > prevTemp;
