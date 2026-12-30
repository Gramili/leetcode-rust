//! Od najnižeg: svako staje na slobodno mesto ispred kog je tačno k praznih.

use std::cmp::Reverse;

/// Mesta se broje hodanjem kroz red, svaki put od početka.
pub fn reconstruct_queue(mut people: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    // od najnižeg; među jednakima prvo onaj ispred kog treba više ljudi
    people.sort_unstable_by_key(|p| (p[0], Reverse(p[1])));
    // prazan Vec je znak za slobodno mesto i ne zauzima memoriju
    let mut queue = vec![Vec::new(); people.len()];
    for person in people {
        // svi koji tek dolaze su bar toliko visoki: treba k praznih ispred
        let mut before = person[1];
        for place in &mut queue {
            if !place.is_empty() {
                continue; // ovde je neko niži, i on se ne broji
            }
            if before == 0 {
                *place = person;
                break;
            }
            before -= 1;
        }
    }
    queue
}
