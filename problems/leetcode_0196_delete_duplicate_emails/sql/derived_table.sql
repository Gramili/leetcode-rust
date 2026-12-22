DELETE FROM Person
WHERE id NOT IN (
  SELECT keep
  FROM (
    -- Po jedan red za svaku adresu: najmanji id, onaj koji ostaje.
    SELECT MIN(id) AS keep
    FROM Person
    GROUP BY email
  ) AS t   -- gotova pre brisanja; bez nje MySQL javlja grešku 1093
);
