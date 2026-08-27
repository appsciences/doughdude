import 'package:home_widget/home_widget.dart';
import 'package:intl/intl.dart';
import '../models/balance_snapshot.dart';
import 'widget_store.dart';

class HomeWidgetStore implements WidgetStore {
  HomeWidgetStore() {
    HomeWidget.setAppGroupId('group.com.appsciences.doughdude');
  }
  @override
  Future<void> save(BalanceSnapshot snapshot) async {
    final money = NumberFormat.simpleCurrency(name: 'USD');
    await HomeWidget.saveWidgetData(
      'total',
      money.format(snapshot.totalAvailable),
    );
    await HomeWidget.saveWidgetData('updated', snapshot.asOf.toIso8601String());
    await HomeWidget.saveWidgetData(
      'accounts',
      snapshot.accounts
          .map(
            (a) =>
                '${a.institution}  ${a.displayBalance == null ? '—' : money.format(a.displayBalance)}',
          )
          .join('\n'),
    );
    await HomeWidget.updateWidget(
      androidName: 'DoughDudeWidget',
      iOSName: 'DoughDudeWidget',
    );
  }
}
