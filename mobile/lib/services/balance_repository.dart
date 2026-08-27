import '../models/balance_snapshot.dart';

abstract interface class BalanceRepository {
  Future<BalanceSnapshot> fetch();
}
