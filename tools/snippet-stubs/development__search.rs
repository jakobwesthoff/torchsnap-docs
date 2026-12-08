// The gadget's own names in the examples of the search page.

pub use serde::{Deserialize, Serialize};

pub struct ThisGadget;

/// The snippets gadget of the matcher example.
pub struct SnippetsGadget {
    pub snippets: Vec<Snippet>,
}

pub struct Snippet {
    pub id: String,
    pub name: String,
    pub text: String,
}

pub struct BangsPlugin;

#[derive(Clone)]
pub enum Command {
    Demo,
    Copy(String),
    Toggle(String),
    CopyId(String),
    Forget(String),
}
