import 'package:doughdude/models/balance_snapshot.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('parses accounts and sums available cash', () {
    final snapshot = BalanceSnapshot.fromJson({
      'asOf': '2026-08-26T14:05:00.000Z',
      'accounts': [
        {
          'id': 'schwab-checking',
          'institution': 'Schwab',
          'name': 'Investor Checking',
          'available': 1200.25,
          'current': 1250.25,
          'currency': 'USD',
          'status': 'available',
        },
        {
          'id': 'mercury-checking',
          'institution': 'Mercury',
          'name': 'Business Checking',
          'available': null,
          'current': 800,
          'currency': 'USD',
          'status': 'available',
        },
      ],
    });

    expect(snapshot.totalAvailable, 2000.25);
    expect(snapshot.accounts.first.displayBalance, 1200.25);
    expect(snapshot.accounts.last.displayBalance, 800);
  });

  test('excludes unavailable accounts from the total', () {
    final snapshot = BalanceSnapshot.fromJson({
      'asOf': '2026-08-26T14:05:00.000Z',
      'accounts': [
        {
          'id': 'paypal',
          'institution': 'PayPal',
          'name': 'PayPal',
          'available': null,
          'current': null,
          'currency': 'USD',
          'status': 'unavailable',
        },
      ],
    });

    expect(snapshot.totalAvailable, 0);
    expect(snapshot.accounts.single.displayBalance, isNull);
  });
}
