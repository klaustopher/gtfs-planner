cask "gtfs-planner" do
  version "2.1.0"
  sha256 "c920972cf1ade4b2048055b770afb33e889da9941068cd165ca457dbd3875af4"

  url "https://github.com/klaustopher/gtfs-planner/releases/download/v#{version}/gtfs-planner_v#{version}_macOS_universal.dmg"
  name "GTFS Planner"
  desc "Visualize GTFS transit data and plan multi-leg journeys"
  homepage "https://github.com/klaustopher/gtfs-planner"

  livecheck do
    url :url
    strategy :github_latest
  end

  depends_on macos: :big_sur

  app "gtfs-planner.app"

  zap trash: [
    "~/Library/Application Support/gtfs-planner",
    "~/Library/Preferences/me.kgz.gtfs-planner.plist",
    "~/Library/Saved Application State/me.kgz.gtfs-planner.savedState",
  ]

  caveats <<~EOS
    Your imported GTFS database is kept at
      ~/Library/Application Support/gtfs-planner
    so reinstalls and upgrades don't force a multi-gigabyte re-import.

    To remove it together with the app:
      brew uninstall --zap gtfs-planner
  EOS
end
