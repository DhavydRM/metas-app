import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Info, Trash2 } from 'lucide-react-native';
import { MetasButton } from '@/components/ui/MetasButton';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';

interface DeleteGoalDialogProps {
  visible: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

// Tela 09 · Diálogo centralizado de confirmação de exclusão com aviso explícito
// de que rotinas vinculadas e histórico diário são preservados
export function DeleteGoalDialog({
  visible,
  loading = false,
  onCancel,
  onConfirm,
}: DeleteGoalDialogProps) {
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.root}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancelar exclusão"
          onPress={onCancel}
          style={[styles.scrim, { backgroundColor: colors.overlay }]}
        />

        <View
          style={[
            styles.dialog,
            {
              backgroundColor: colors.bg,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.iconBadge, { backgroundColor: colors.dangerSoft }]}>
            <Trash2 size={24} color={colors.danger} strokeWidth={2} />
          </View>

          <View style={styles.textGroup}>
            <Text style={[styles.title, { color: colors.text }]}>
              Excluir esta meta?
            </Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              Esta ação remove permanentemente a meta e todas as suas submetas.
            </Text>
          </View>

          <View
            style={[
              styles.callout,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Info
              size={18}
              color={colors.primary}
              strokeWidth={2}
              style={styles.calloutIcon}
            />
            <Text style={[styles.calloutText, { color: colors.textSecondary }]}>
              As rotinas vinculadas serão apenas desvinculadas — o histórico diário não será apagado.
            </Text>
          </View>

          <View style={styles.actionsRow}>
            <View style={styles.actionCol}>
              <MetasButton
                label="Cancelar"
                variant="secondary"
                fullWidth
                disabled={loading}
                onPress={onCancel}
              />
            </View>
            <View style={styles.actionCol}>
              <MetasButton
                label="Excluir meta"
                variant="danger"
                fullWidth
                disabled={loading}
                onPress={onConfirm}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[6],
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing[6],
    gap: spacing[4],
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    gap: spacing[2],
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xl,
    lineHeight: 27,
  },
  description: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.base,
    lineHeight: 24,
  },
  callout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
    padding: spacing[3],
    borderRadius: radii.md,
    borderWidth: 1,
  },
  calloutIcon: {
    marginTop: 2,
  },
  calloutText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing[3],
    paddingTop: spacing[2],
  },
  actionCol: {
    flex: 1,
  },
});
