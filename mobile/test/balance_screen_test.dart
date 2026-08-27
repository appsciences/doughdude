import 'package:doughdude/main.dart';
import 'package:doughdude/models/balance_snapshot.dart';
import 'package:doughdude/services/balance_repository.dart';
import 'package:doughdude/services/widget_store.dart';
import 'package:flutter_test/flutter_test.dart';

class FakeRepository implements BalanceRepository {
  FakeRepository(this.snapshot);
  final BalanceSnapshot snapshot;

  @override
  Future<BalanceSnapshot> fetch() async => snapshot;
}

class FakeWidgetStore implements WidgetStore {
  BalanceSnapshot? saved;

  @override
  Future<void> save(BalanceSnapshot snapshot) async => saved = snapshot;
}

void main() {
  testWidgets('shows total, breakdown, freshness, and refresh action', (
    tester,
  ) async {
    final snapshot = BalanceSnapshot.fromJson({
      'asOf': DateTime.now().toUtc().toIso8601String(),
      'accounts': [
        {
          'id': 'schwab',
          'institution': 'Schwab',
          'name': 'Investor Checking',
          'available': 1234.56,
          'current': 1234.56,
          'currency': 'USD',
          'status': 'available',
        },
        {
          'id': 'mercury',
          'institution': 'Mercury',
          'name': 'Business Checking',
          'available': 765.44,
          'current': 765.44,
          'currency': 'USD',
          'status': 'available',
        },
      ],
    });
    final widgetStore = FakeWidgetStore();

    await tester.pumpWidget(
      DoughDudeApp(
        repository: FakeRepository(snapshot),
        widgetStore: widgetStore,
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text(r'$2,000.00'), findsOneWidget);
    expect(find.text('Schwab'), findsOneWidget);
    expect(find.text('Mercury'), findsOneWidget);
    expect(find.textContaining('Updated'), findsOneWidget);
    expect(find.byTooltip('Refresh balances'), findsOneWidget);
    expect(widgetStore.saved, same(snapshot));
  });
}
