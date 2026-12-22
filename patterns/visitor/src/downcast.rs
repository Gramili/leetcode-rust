use std::any::Any;

/// Delovi dokumenta su zasebni tipovi, a čuvaju se kao `dyn Any`.
pub struct Heading(pub String);
pub struct Paragraph(pub String);
pub struct Quote(pub String);
pub struct Image(pub String);
pub struct Group(pub Vec<Box<dyn Any>>);

/// Broji reči. Napisano pre nego što je `Quote` dodat u dokument.
pub fn words(block: &dyn Any) -> usize {
    if let Some(heading) = block.downcast_ref::<Heading>() {
        heading.0.split_whitespace().count()
    } else if let Some(text) = block.downcast_ref::<Paragraph>() {
        text.0.split_whitespace().count()
    } else if let Some(group) = block.downcast_ref::<Group>() {
        group.0.iter().map(|item| words(&**item)).sum()
    } else {
        // Zamišljeno za slike, ali ovde završi i svaki nov tip.
        0
    }
}

/// Novija operacija, pa zna za sve delove.
pub fn markdown(block: &dyn Any) -> Vec<String> {
    if let Some(Heading(text)) = block.downcast_ref() {
        vec![format!("# {text}")]
    } else if let Some(Paragraph(text)) = block.downcast_ref() {
        vec![text.clone()]
    } else if let Some(Quote(text)) = block.downcast_ref() {
        vec![format!("> {text}")]
    } else if let Some(Image(text)) = block.downcast_ref() {
        vec![format!("![{text}]")]
    } else if let Some(Group(items)) = block.downcast_ref() {
        items.iter().flat_map(|item| markdown(&**item)).collect()
    } else {
        Vec::new()
    }
}
