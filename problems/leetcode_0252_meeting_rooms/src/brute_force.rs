//! Gruba sila: svaki sastanak sa svakim posle njega na spisku.
//! Vreme O(n²), dodatna memorija O(1).

pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {
    for (i, a) in intervals.iter().enumerate() {
        // Parovi (a, b) i (b, a) su isto pitanje, pa se ide samo napred.
        for b in &intervals[i + 1..] {
            // Svaki počinje pre nego što se drugi završi: preklapaju se.
            if a[0] < b[1] && b[0] < a[1] {
                return false;
            }
        }
    }
    true
}
