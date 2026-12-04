import { AppId } from "@/lib/types";
import MailApp from "./apps/MailApp";
import BrowserApp from "./apps/BrowserApp";
import NotesApp from "./apps/NotesApp";
import TerminalApp from "./apps/TerminalApp";
import AssistantApp from "./apps/AssistantApp";
import FolderApp from "./apps/FolderApp";
import TrashApp from "./apps/TrashApp";
import WalletApp from "./apps/WalletApp";
import SettingsApp from "./apps/SettingsApp";

export default function AppRenderer({ appId }: { appId: AppId }) {
  switch (appId) {
    case "mail":
      return <MailApp />;
    case "browser":
      return <BrowserApp />;
    case "notes":
      return <NotesApp />;
    case "terminal":
      return <TerminalApp />;
    case "assistant":
      return <AssistantApp />;
    case "folder":
      return <FolderApp />;
    case "trash":
      return <TrashApp />;
    case "wallet":
      return <WalletApp />;
    case "settings":
      return <SettingsApp />;
    default:
      return null;
  }
}
