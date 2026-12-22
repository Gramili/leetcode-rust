//! Dvosmerna pretraga u širinu gradi grane ka cilju, pa ih obilazi.
use std::collections::HashMap;
use std::mem;

pub fn find_ladders(
    begin_word: String,
    end_word: String,
    word_list: Vec<String>,
) -> Vec<Vec<String>> {
    // Indeksi reči koje se od `word` razlikuju u tačno jednom slovu.
    fn neighbors(word: &[u8], index: &HashMap<&[u8], usize>, out: &mut Vec<usize>) {
        out.clear();
        let mut buf = word.to_vec();
        for i in 0..buf.len() {
            let old = buf[i];
            for c in b'a'..=b'z' {
                if c == old {
                    continue;
                }
                buf[i] = c;
                if let Some(&j) = index.get(&buf[..]) {
                    out.push(j);
                }
            }
            buf[i] = old;
        }
    }

    // Svi putevi od u do cilja kroz zapamćene grane.
    fn walk(
        u: usize,
        goal: usize,
        next: &[Vec<usize>],
        words: &[&str],
        path: &mut Vec<usize>,
        out: &mut Vec<Vec<String>>,
    ) {
        path.push(u);
        if u == goal {
            out.push(path.iter().map(|&i| words[i].to_string()).collect());
        } else {
            for &v in &next[u] {
                walk(v, goal, next, words, path, out);
            }
        }
        path.pop();
    }

    let mut words: Vec<&str> = word_list.iter().map(|w| w.as_str()).collect();
    let mut index: HashMap<&[u8], usize> = HashMap::new();
    for (i, w) in words.iter().enumerate() {
        index.insert(w.as_bytes(), i);
    }
    let Some(&goal) = index.get(end_word.as_bytes()) else {
        return Vec::new();
    };
    let start = *index.entry(begin_word.as_bytes()).or_insert_with(|| {
        words.push(&begin_word);
        words.len() - 1
    });
    let n = words.len();

    // Strana reči: 0 još niko, 1 talas sa početka, 2 talas sa cilja.
    let mut side = vec![0u8; n];
    side[start] = 1;
    side[goal] = 2;
    // U kom krugu je reč dobila stranu; više roditelja iz istog kruga.
    let mut round_of = vec![0usize; n];
    // toward[u]: reči korak bliže cilju na nekom najkraćem putu.
    let mut toward: Vec<Vec<usize>> = vec![Vec::new(); n];
    let (mut front, mut back) = (vec![start], vec![goal]);
    let mut forward = true; // da li je front talas sa početka
    let mut met = false;
    let mut near = Vec::new();
    let mut round = 0;
    while !front.is_empty() && !back.is_empty() && !met {
        // Širi se manji talas.
        if front.len() > back.len() {
            mem::swap(&mut front, &mut back);
            forward = !forward;
        }
        round += 1;
        let (mine, theirs) = if forward { (1, 2) } else { (2, 1) };
        let mut next = Vec::new();
        // Grane ka novim rečima čekaju kraj kruga: posle susreta
        // ne trebaju, jer ne vode do drugog talasa.
        let mut pending = Vec::new();
        let mut meeting = Vec::new();
        for &u in &front {
            neighbors(words[u].as_bytes(), &index, &mut near);
            for &v in &near {
                if side[v] == theirs {
                    met = true;
                    meeting.push((u, v));
                } else if side[v] == 0 {
                    side[v] = mine; // prvi dolazak u ovom krugu
                    round_of[v] = round;
                    next.push(v);
                    pending.push((u, v));
                } else if side[v] == mine && round_of[v] == round {
                    pending.push((u, v)); // još jedan roditelj iz kruga
                }
            }
        }
        let keep = if met { meeting } else { pending };
        // Grana uvek pokazuje od početka ka cilju.
        for (u, v) in keep {
            if forward {
                toward[u].push(v);
            } else {
                toward[v].push(u);
            }
        }
        front = next;
    }
    let mut out = Vec::new();
    if met {
        walk(start, goal, &toward, &words, &mut Vec::new(), &mut out);
    }
    out
}
