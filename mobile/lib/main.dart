import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'models/balance_snapshot.dart';
import 'services/balance_repository.dart';
import 'services/http_balance_repository.dart';
import 'services/home_widget_store.dart';
import 'services/widget_store.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    DoughDudeApp(
      repository: HttpBalanceRepository.fromEnvironment(),
      widgetStore: HomeWidgetStore(),
    ),
  );
}

class DoughDudeApp extends StatelessWidget {
  const DoughDudeApp({
    required this.repository,
    required this.widgetStore,
    super.key,
  });
  final BalanceRepository repository;
  final WidgetStore widgetStore;
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'DoughDude',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xff255f4b)),
      scaffoldBackgroundColor: const Color(0xfff5f2e9),
      useMaterial3: true,
    ),
    home: BalanceScreen(repository: repository, widgetStore: widgetStore),
  );
}

class BalanceScreen extends StatefulWidget {
  const BalanceScreen({
    required this.repository,
    required this.widgetStore,
    super.key,
  });
  final BalanceRepository repository;
  final WidgetStore widgetStore;
  @override
  State<BalanceScreen> createState() => _BalanceScreenState();
}

class _BalanceScreenState extends State<BalanceScreen> {
  BalanceSnapshot? _snapshot;
  Object? _error;
  bool _loading = false;
  @override
  void initState() {
    super.initState();
    _refresh();
  }

  Future<void> _refresh() async {
    if (_loading) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final snapshot = await widget.repository.fetch();
      await widget.widgetStore.save(snapshot);
      if (mounted) setState(() => _snapshot = snapshot);
    } catch (error) {
      if (mounted) setState(() => _error = error);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final snapshot = _snapshot;
    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: const Text('DoughDude'),
        actions: [
          IconButton(
            tooltip: 'Refresh balances',
            onPressed: _loading ? null : _refresh,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
          children: [
            if (_loading && snapshot == null)
              const SizedBox(
                height: 300,
                child: Center(child: CircularProgressIndicator()),
              )
            else if (_error != null && snapshot == null)
              _ErrorCard(onRetry: _refresh)
            else if (snapshot != null) ...[
              _TotalCard(snapshot: snapshot),
              const SizedBox(height: 24),
              Text('Accounts', style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 10),
              ...snapshot.accounts.map(
                (account) => _AccountCard(account: account),
              ),
              if (_error != null)
                Padding(
                  padding: const EdgeInsets.only(top: 12),
                  child: Text(
                    'Couldn’t refresh. Showing the last update.',
                    style: TextStyle(
                      color: Theme.of(context).colorScheme.error,
                    ),
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }
}

class _TotalCard extends StatelessWidget {
  const _TotalCard({required this.snapshot});
  final BalanceSnapshot snapshot;
  @override
  Widget build(BuildContext context) {
    final local = snapshot.asOf.toLocal();
    return Card(
      color: const Color(0xff173f34),
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Available cash',
              style: TextStyle(color: Color(0xffb8d8c9), fontSize: 15),
            ),
            const SizedBox(height: 8),
            Text(
              NumberFormat.simpleCurrency(
                name: 'USD',
              ).format(snapshot.totalAvailable),
              style: const TextStyle(
                color: Colors.white,
                fontSize: 42,
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 14),
            Text(
              'Updated ${DateFormat.jm().format(local)} · ${DateFormat.MMMd().format(local)}',
              style: const TextStyle(color: Color(0xffb8d8c9)),
            ),
          ],
        ),
      ),
    );
  }
}

class _AccountCard extends StatelessWidget {
  const _AccountCard({required this.account});
  final BalanceAccount account;
  @override
  Widget build(BuildContext context) {
    final balance = account.displayBalance;
    return Card(
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
        leading: CircleAvatar(
          child: Text(account.institution.characters.first),
        ),
        title: Text(account.institution),
        subtitle: Text(account.name),
        trailing: Text(
          balance == null
              ? 'Unavailable'
              : NumberFormat.simpleCurrency(
                  name: account.currency,
                ).format(balance),
          style: TextStyle(
            fontWeight: FontWeight.w700,
            color: balance == null ? Theme.of(context).colorScheme.error : null,
          ),
        ),
      ),
    );
  }
}

class _ErrorCard extends StatelessWidget {
  const _ErrorCard({required this.onRetry});
  final VoidCallback onRetry;
  @override
  Widget build(BuildContext context) => Card(
    child: Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        children: [
          const Icon(Icons.cloud_off_rounded, size: 42),
          const SizedBox(height: 12),
          const Text('Balances are unavailable right now.'),
          const SizedBox(height: 12),
          FilledButton(onPressed: onRetry, child: const Text('Try again')),
        ],
      ),
    ),
  );
}
