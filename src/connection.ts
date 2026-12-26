import { openDatabaseSync } from 'expo-sqlite';
import { openDatabase } from './database.ts';

export const database = openDatabase(openDatabaseSync('goals.db'));
