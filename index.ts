// what: Unistyles and global fetch must initialize before expo-router imports screens.
import "./unistyles";
import "@/lib/nitro-fetch";
import "@/lib/background-task";
import "expo-router/entry";
