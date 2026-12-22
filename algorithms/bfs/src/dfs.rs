//! Pretraga u dubinu (DFS): ide što dalje jednom granom, pa se vraća.
//! Nađe neki put, ali ne nužno najkraći. Vreme i memorija O(V + E).

/// Za svaki čvor spisak njegovih suseda.
pub type Graph = [Vec<usize>];
/// Čvorovi redom od starta do cilja.
pub type Path = Vec<usize>;

pub fn find_path(graph: &Graph, start: usize, end: usize) -> Option<Path> {
    let n = graph.len();
    let mut visited = vec![false; n];
    // Čvor iz kog smo stigli; tako se put na kraju čita unazad.
    let mut prev: Vec<Option<usize>> = vec![None; n];
    // Na steku je par: čvor, i odakle je stavljen.
    let mut stack = vec![(start, None)];
    // Sa steka prvo izlazi onaj ko je poslednji ušao, pa idemo u dubinu.
    while let Some((u, from)) = stack.pop() {
        // Isti čvor može da čeka više puta; važi samo prvo izvlačenje.
        if visited[u] {
            continue;
        }
        visited[u] = true;
        prev[u] = from;
        if u == end {
            // Stajemo na prvom nađenom putu, ma koliko bio dug.
            let mut path = vec![end];
            let mut v = end;
            while let Some(p) = prev[v] {
                path.push(p);
                v = p;
            }
            path.reverse();
            return Some(path);
        }
        // Susede stavljamo unazad, da prvi sa spiska bude na vrhu.
        for &v in graph[u].iter().rev() {
            if !visited[v] {
                stack.push((v, Some(u)));
            }
        }
    }
    None
}
