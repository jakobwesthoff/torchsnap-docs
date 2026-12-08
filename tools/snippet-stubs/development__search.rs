// The gadget's own names in the examples of the search page.

pub use serde::{Deserialize, Serialize};

pub struct ThisGadget;

pub struct BangsPlugin;

#[derive(Clone)]
pub enum Command {
    Demo,
    Toggle(String),
    CopyId(String),
    Forget(String),
}
