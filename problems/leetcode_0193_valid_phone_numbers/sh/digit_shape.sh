awk '{
  shape = $0                     # red ostaje netaknut, menja se kopija
  gsub(/[0-9]/, "0", shape)      # svaka cifra postaje nula
}
# Dalje je to obično poređenje dva teksta: bez sidara i bez kosih crta.
shape == "000-000-0000" || shape == "(000) 000-0000"' file.txt
