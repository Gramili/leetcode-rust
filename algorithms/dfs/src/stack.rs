//! Ista pretraga u dubinu sa tri boje, sa sopstvenim stekom. Uz svaki čvor
//! na steku stoji i dokle se stiglo u njegovim susedima, pa se zna kad je
//! završen. Vreme O(V + E), memorija O(V), i to na heap-u.

/// Za svaki čvor spisak čvorova u koje iz njega vodi strelica.
pub type Graph = [Vec<usize>];
/// Svi čvorovi, tako da svaka strelica ide sleva udesno.
pub type Order = Vec<usize>;
/// Čvorovi kruga: iz svakog strelica u sledeći, iz poslednjeg u prvi.
pub type Cycle = Vec<usize>;

pub fn order(graph: &Graph) -> Result<Order, Cycle> {
    #[derive(Clone, Copy, PartialEq)]
    enum Color {
        New,    // još nismo ušli
        OnPath, // na steku je
        Done,   // skinut sa steka, i sve iza njega je pregledano
    }

    let n = graph.len();
    let mut color = vec![Color::New; n];
    let mut finished = Vec::with_capacity(n);
    // Par: čvor, i iterator kroz njegove susede. Iterator sam pamti dokle
    // se stiglo, kao što bi to pamtio prekinuti rekurzivni poziv.
    let mut stack = Vec::new();
    for root in 0..n {
        if color[root] != Color::New {
            continue;
        }
        color[root] = Color::OnPath;
        stack.push((root, graph[root].iter()));
        // Vrh se samo gleda, ne skida: možda još ima suseda.
        while let Some((u, rest)) = stack.last_mut() {
            let u = *u;
            // Dalje po susedima čvora u, od mesta gde je stao. Završene
            // preskačemo: iz njih se do u ne stiže.
            let ahead = rest.find(|&&v| color[v] != Color::Done);
            match ahead {
                Some(&v) if color[v] == Color::New => {
                    color[v] = Color::OnPath;
                    stack.push((v, graph[v].iter()));
                }
                // Nije ni nov ni završen, dakle čeka na steku. Na steku je
                // tačno trenutni put, a krug je njegov deo od v do vrha.
                Some(&v) => {
                    let path = stack.iter().map(|&(x, _)| x);
                    return Err(path.skip_while(|&x| x != v).collect());
                }
                // Suseda više nema, pa je u završen i tek sad se skida.
                None => {
                    color[u] = Color::Done;
                    finished.push(u);
                    stack.pop();
                }
            }
        }
    }
    // Prvi završen ide na kraj.
    finished.reverse();
    Ok(finished)
}
