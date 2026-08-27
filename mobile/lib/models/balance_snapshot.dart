class BalanceSnapshot {
  const BalanceSnapshot({required this.asOf, required this.accounts});
  factory BalanceSnapshot.fromJson(Map<String, dynamic> json) =>
      BalanceSnapshot(
        asOf: DateTime.parse(json['asOf'] as String),
        accounts: (json['accounts'] as List<dynamic>)
            .map(
              (item) => BalanceAccount.fromJson(item as Map<String, dynamic>),
            )
            .toList(growable: false),
      );
  final DateTime asOf;
  final List<BalanceAccount> accounts;
  double get totalAvailable =>
      accounts.fold(0, (sum, account) => sum + (account.displayBalance ?? 0));
}

class BalanceAccount {
  const BalanceAccount({
    required this.id,
    required this.institution,
    required this.name,
    required this.available,
    required this.current,
    required this.currency,
    required this.status,
  });
  factory BalanceAccount.fromJson(Map<String, dynamic> json) => BalanceAccount(
    id: json['id'] as String,
    institution: json['institution'] as String,
    name: json['name'] as String,
    available: (json['available'] as num?)?.toDouble(),
    current: (json['current'] as num?)?.toDouble(),
    currency: json['currency'] as String? ?? 'USD',
    status: json['status'] as String? ?? 'available',
  );
  final String id;
  final String institution;
  final String name;
  final double? available;
  final double? current;
  final String currency;
  final String status;
  double? get displayBalance =>
      status == 'unavailable' ? null : available ?? current;
}
