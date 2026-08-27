import '../models/balance_snapshot.dart';

abstract interface class WidgetStore {
  Future<void> save(BalanceSnapshot snapshot);
}
