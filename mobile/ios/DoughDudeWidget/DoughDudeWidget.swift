import SwiftUI
import WidgetKit

private let appGroup = "group.com.appsciences.doughdude"

struct BalanceEntry: TimelineEntry {
  let date: Date
  let total: String
  let accounts: String
  let updated: String
}

struct BalanceProvider: TimelineProvider {
  func placeholder(in context: Context) -> BalanceEntry { BalanceEntry(date: .now, total: "$—", accounts: "Open DoughDude to refresh", updated: "Not updated yet") }
  func getSnapshot(in context: Context, completion: @escaping (BalanceEntry) -> Void) { completion(readEntry()) }
  func getTimeline(in context: Context, completion: @escaping (Timeline<BalanceEntry>) -> Void) {
    completion(Timeline(entries: [readEntry()], policy: .after(Date().addingTimeInterval(15 * 60))))
  }
  private func readEntry() -> BalanceEntry {
    let defaults = UserDefaults(suiteName: appGroup)
    return BalanceEntry(date: .now, total: defaults?.string(forKey: "total") ?? "$—", accounts: defaults?.string(forKey: "accounts") ?? "Open DoughDude to refresh", updated: defaults?.string(forKey: "updated") ?? "Not updated yet")
  }
}

struct DoughDudeWidgetView: View {
  let entry: BalanceEntry
  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      Text("AVAILABLE CASH").font(.caption2).foregroundStyle(.secondary)
      Text(entry.total).font(.title.bold())
      Text(entry.accounts).font(.caption).lineLimit(4)
      Spacer(minLength: 0)
      Text(entry.updated).font(.caption2).foregroundStyle(.secondary).lineLimit(1)
    }.containerBackground(Color(red: 0.09, green: 0.25, blue: 0.20), for: .widget)
  }
}

@main struct DoughDudeWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "DoughDudeWidget", provider: BalanceProvider()) { DoughDudeWidgetView(entry: $0) }
      .configurationDisplayName("Available cash").description("Your latest account balances.")
      .supportedFamilies([.systemMedium, .systemLarge])
  }
}
