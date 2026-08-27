import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/balance_snapshot.dart';
import 'balance_repository.dart';

class HttpBalanceRepository implements BalanceRepository {
  HttpBalanceRepository({
    required this.endpoint,
    required this.apiToken,
    http.Client? client,
  }) : _client = client ?? http.Client();
  factory HttpBalanceRepository.fromEnvironment() => HttpBalanceRepository(
    endpoint: Uri.parse(
      const String.fromEnvironment(
        'BALANCES_API_URL',
        defaultValue: 'http://localhost:5001/balances',
      ),
    ),
    apiToken: const String.fromEnvironment('BALANCES_API_TOKEN'),
  );
  final Uri endpoint;
  final String apiToken;
  final http.Client _client;
  @override
  Future<BalanceSnapshot> fetch() async {
    if (apiToken.isEmpty) {
      throw StateError('BALANCES_API_TOKEN is not configured');
    }
    final response = await _client.get(
      endpoint,
      headers: {'Authorization': 'Bearer $apiToken'},
    );
    if (response.statusCode != 200) {
      throw StateError('Balance service returned ${response.statusCode}');
    }
    return BalanceSnapshot.fromJson(
      jsonDecode(response.body) as Map<String, dynamic>,
    );
  }
}
