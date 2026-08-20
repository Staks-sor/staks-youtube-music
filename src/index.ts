import { App, Bootstrap, RegisterApp, RegisterModPackage } from "@hotbunny/hackhub-content-sdk";
import playerHtml from "../player.html";

@RegisterApp
export class YouTubeMusicApp extends App {
  AppName = "youtubemusic";
  Title = "YouTube Music";
  Icon = "./musicplayericon.png";
  HTML = playerHtml;
  DefaultSize = { width: 980, height: 680 };
  MinSize = { width: 720, height: 520 };
  MaxOpen = 1;
  Unlocked = true;
  Store = {
    title: "YouTube Music",
    description: "Search YouTube Music and listen without leaving HackHub.",
    ratings: 5,
  };
}

@RegisterModPackage
export default class YouTubeMusicMod extends Bootstrap {
  OnModPackageLoaded() {
    console.log("[Staks YouTube Music] loaded");
  }

  OnModPackageUnloaded() {
    console.log("[Staks YouTube Music] unloaded");
  }
}
