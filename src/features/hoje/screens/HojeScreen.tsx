import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MetasActivityRow } from '@/components/ui/MetasActivityRow';
import { MetasPeriodHeader } from '@/components/ui/MetasPeriodHeader';
import { MetasTag } from '@/components/ui/MetasTag';
import { useTheme } from '@/theme/ThemeContext';
import { spacing } from '@/theme/tokens';
import { ActivityActionSheet } from '../components/ActivityActionSheet';
import { DatePickerModal } from '../components/DatePickerModal';
import { HojeEmptyState } from '../components/HojeEmptyState';
import { HojeHeader } from '../components/HojeHeader';
import { HojeProgressCard } from '../components/HojeProgressCard';
import { NewOneOffSheet } from '../components/NewOneOffSheet';
import { RegisterReasonSheet } from '../components/RegisterReasonSheet';
import { YesterdayPendingBanner } from '../components/YesterdayPendingBanner';
import { YesterdayPendingSheet } from '../components/YesterdayPendingSheet';
import {
  formatCompactDatePtBr,
  formatHeaderDatePtBr,
  getRelativeDayTitle,
} from '../dateUtils';
import { useHojeScreen } from '../hooks/useHojeScreen';
import { formatEntryReasonLabel } from '../logic';
import { DailyEntryView } from '../types';

// Tela principal "Hoje" integrando as 6 telas aprovadas no Doop (01 a 06)
export function HojeScreen() {
  const { colors } = useTheme();
  const hoje = useHojeScreen();

  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [oneOffSheetOpen, setOneOffSheetOpen] = useState(false);
  const [editingOneOff, setEditingOneOff] = useState<DailyEntryView | null>(null);
  const [pendingSheetOpen, setPendingSheetOpen] = useState(false);
  const [menuEntry, setMenuEntry] = useState<DailyEntryView | null>(null);
  const [reasonTarget, setReasonTarget] = useState<{
    entry: DailyEntryView;
    status: 'skipped' | 'missed';
    reopenPendingSheet: boolean;
  } | null>(null);

  const headerTitle = getRelativeDayTitle(hoje.selectedDate, hoje.todayDate);
  const headerSubtitle = formatHeaderDatePtBr(hoje.selectedDate);

  const showFirstTimeEmpty = !hoje.hasActiveRoutines && hoje.entries.length === 0;
  const showFreeDayEmpty = hoje.hasActiveRoutines && hoje.entries.length === 0;

  const handleConfigureFirstRoutine = () => {
    // Abre a aba Ajustes acionando automaticamente o modal de cadastro de rotina fixa
    router.push({
      pathname: '/(tabs)/ajustes',
      params: { openNewRoutine: '1' },
    });
  };

  const openNewOneOff = () => {
    setEditingOneOff(null);
    setOneOffSheetOpen(true);
  };

  const handleRegisterReasonFromYesterday = (entry: DailyEntryView) => {
    setPendingSheetOpen(false);
    setReasonTarget({
      entry,
      status: 'missed',
      reopenPendingSheet: true,
    });
  };

  const handleCloseReasonSheet = () => {
    const shouldReopen = reasonTarget?.reopenPendingSheet ?? false;
    setReasonTarget(null);
    if (shouldReopen && hoje.yesterdayPending.totalCount > 0) {
      setPendingSheetOpen(true);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.bg }]}>
      <View style={[styles.container, { backgroundColor: colors.surface }]}>
        <HojeHeader
          title={headerTitle}
          dateSubtitle={headerSubtitle}
          isCalendarHighlighted={dateModalOpen || !hoje.isViewingToday}
          onPressCalendar={() => setDateModalOpen(true)}
          onPressNewTask={openNewOneOff}
        />

        {hoje.loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : showFirstTimeEmpty || showFreeDayEmpty ? (
          <View style={styles.emptyWrap}>
            {hoje.isViewingToday && hoje.yesterdayPending.totalCount > 0 ? (
              <View style={styles.emptyBannerWrap}>
                <YesterdayPendingBanner
                  summary={hoje.yesterdayPending}
                  onPressReview={() => setPendingSheetOpen(true)}
                />
              </View>
            ) : null}

            <HojeEmptyState
              hasNoRoutinesAtAll={showFirstTimeEmpty}
              selectedDateLabel={formatCompactDatePtBr(hoje.selectedDate)}
              onPressConfigureRoutine={handleConfigureFirstRoutine}
              onPressAddOneOff={openNewOneOff}
            />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <HojeProgressCard progress={hoje.progress} />

            {hoje.isViewingToday ? (
              <YesterdayPendingBanner
                summary={hoje.yesterdayPending}
                onPressReview={() => setPendingSheetOpen(true)}
              />
            ) : null}

            {hoje.periodGroups.map((group) => (
              <View key={group.period} style={styles.periodGroup}>
                <MetasPeriodHeader
                  title={group.label}
                  countLabel={`${group.completedCount} de ${group.totalCount}`}
                />

                {group.entries.map((entry) => (
                  <MetasActivityRow
                    key={entry.id}
                    title={entry.title}
                    status={entry.status}
                    reasonLabel={formatEntryReasonLabel(entry)}
                    onToggleComplete={() => hoje.toggleComplete(entry)}
                    onOpenMenu={() => setMenuEntry(entry)}
                    tags={
                      <>
                        {entry.entryType === 'one_off' ? (
                          <MetasTag label="Pontual" tone="neutral" />
                        ) : null}
                        {entry.goalTitle ? (
                          <MetasTag label={`Meta · ${entry.goalTitle}`} tone="primary" />
                        ) : null}
                      </>
                    }
                  />
                ))}
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <NewOneOffSheet
        visible={oneOffSheetOpen}
        targetDate={hoje.selectedDate}
        isToday={hoje.isViewingToday}
        goals={hoje.goals}
        editingEntry={editingOneOff}
        onClose={() => {
          setOneOffSheetOpen(false);
          setEditingOneOff(null);
        }}
        onSubmit={(payload) => hoje.saveOneOffTask(payload, editingOneOff)}
      />

      <ActivityActionSheet
        entry={menuEntry}
        onClose={() => setMenuEntry(null)}
        onToggleComplete={(entry) => hoje.toggleComplete(entry)}
        onSkip={(entry) =>
          setReasonTarget({ entry, status: 'skipped', reopenPendingSheet: false })
        }
        onMarkMissed={(entry) =>
          setReasonTarget({ entry, status: 'missed', reopenPendingSheet: false })
        }
        onEdit={(entry) => {
          setEditingOneOff(entry);
          setOneOffSheetOpen(true);
        }}
        onDeleteOneOff={(entry) => hoje.deleteOneOffTask(entry)}
      />

      <RegisterReasonSheet
        visible={Boolean(reasonTarget)}
        entry={reasonTarget?.entry ?? null}
        targetStatus={reasonTarget?.status ?? 'skipped'}
        reasons={hoje.reasons}
        onClose={handleCloseReasonSheet}
        onConfirm={async (payload) => {
          await hoje.registerReason(payload);
        }}
      />

      <YesterdayPendingSheet
        visible={pendingSheetOpen}
        summary={hoje.yesterdayPending}
        onClose={() => setPendingSheetOpen(false)}
        onRegisterReason={handleRegisterReasonFromYesterday}
        onBringToToday={hoje.bringYesterdayOneOffToToday}
        onDismissOneOff={hoje.dismissYesterdayOneOff}
      />

      <DatePickerModal
        visible={dateModalOpen}
        selectedDate={hoje.selectedDate}
        todayDate={hoje.todayDate}
        loadMonthMarkers={hoje.loadMonthMarkers}
        onClose={() => setDateModalOpen(false)}
        onSelectDate={hoje.selectDate}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: {
    flex: 1,
  },
  emptyBannerWrap: {
    paddingTop: spacing[4],
    paddingHorizontal: spacing[4],
  },
  scrollContent: {
    paddingTop: spacing[4],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[6],
    gap: spacing[5],
  },
  periodGroup: {
    gap: spacing[2],
  },
});
