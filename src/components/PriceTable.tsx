import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { CalcResults } from '../types';

interface PriceTableProps {
  results: CalcResults;
}

const HEADERS = [
  '目标时间',
  '剩余月数',
  '预计总持股',
  '投入本金 (RMB)',
  '平均成本 (HKD)',
  '达标所需股价 (HKD)',
  '盈利 (RMB)',
  '持仓收益率',
];

function rowMeta(row: CalcResults['tableRows'][number]) {
  const { node, months, result, totalCostRmb, profitRmb } = row;
  return {
    key: `${node.year}-${node.month}`,
    label: `${node.year}.${String(node.month).padStart(2, '0')}`,
    months,
    shares: `~${Math.round(result.totalShares).toLocaleString()} 股`,
    cost: `¥ ${Math.round(totalCostRmb).toLocaleString()}`,
    avgCost: `${result.avgCostPrice.toFixed(2)} 港币`,
    targetPrice: `${result.targetPrice.toFixed(2)} 港币`,
    profit: `${result.profitRate >= 0 ? '+' : ''}¥ ${Math.round(profitRmb).toLocaleString()}`,
    profitRate: `${result.profitRate >= 0 ? '+' : ''}${result.profitRate.toFixed(2)}%`,
    color: result.profitRate >= 0 ? '#ff5252' : '#4caf50',
  };
}

/** 手机端卡片列表：把 8 列数据拆成两列键值对 */
function MobileCards({ results }: PriceTableProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {results.tableRows.map((row) => {
        const m = rowMeta(row);
        const fields = [
          { label: '达标所需股价', value: m.targetPrice, color: '#ff6700', bold: true },
          { label: '持仓收益率', value: m.profitRate, color: m.color, bold: true },
          { label: '投入本金', value: m.cost },
          { label: '预计总持股', value: m.shares },
          { label: '平均成本', value: m.avgCost },
          { label: '盈利', value: m.profit, color: m.color, bold: true },
        ];
        return (
          <Box
            key={m.key}
            sx={{
              bgcolor: '#242424',
              border: '1px solid #333',
              borderRadius: 1.75,
              p: 1.75,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                pb: 1.25,
                mb: 1.25,
                borderBottom: '1px solid #333',
              }}
            >
              <Box sx={{ fontSize: 16, fontWeight: 700, color: '#e0e0e0' }}>{m.label}</Box>
              <Box
                sx={{
                  fontSize: 12,
                  color: '#9e9e9e',
                  bgcolor: '#2f2f2f',
                  borderRadius: 1,
                  px: 1,
                  py: 0.25,
                }}
              >
                剩余 {m.months} 个月
              </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
              {fields.map((f) => (
                <Box key={f.label}>
                  <Box sx={{ fontSize: 11, color: '#9e9e9e', mb: 0.25 }}>{f.label}</Box>
                  <Box
                    sx={{
                      fontSize: 14,
                      fontWeight: f.bold ? 700 : 500,
                      color: f.color ?? '#e0e0e0',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {f.value}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

export function PriceTable({ results }: PriceTableProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  if (isMobile) {
    return <MobileCards results={results} />;
  }

  // 粘性首列：横向滚动时目标时间始终可见
  const stickyCol = {
    position: 'sticky',
    left: 0,
    zIndex: 1,
  } as const;

  return (
    <TableContainer
      component={Paper}
      sx={{
        // 平板竖屏：静态高度；桌面：铺满左栏高度（<600px 已在上面 return 卡片列表，走不到这里）
        position: { sm: 'static', md: 'absolute' },
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: { sm: '70vh', md: 'none' },
        bgcolor: '#1e1e1e',
        borderRadius: 1.5,
        border: '1px solid #333',
        overflow: 'auto',
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            {HEADERS.map((h, i) => (
              <TableCell
                key={h}
                align="center"
                sx={{
                  bgcolor: '#282828',
                  color: '#e0e0e0',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  p: '12px 10px',
                  borderBottom: '1px solid #333',
                  borderRight: '1px solid #333',
                  '&:last-child': { borderRight: 'none' },
                  ...(i === 0 ? { ...stickyCol, zIndex: 3 } : {}),
                }}
              >
                {h}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {results.tableRows.map((row) => {
            const m = rowMeta(row);

            const cellSx = {
              color: '#e0e0e0',
              whiteSpace: 'nowrap',
              p: '12px 10px',
              borderBottom: '1px solid #333',
              borderRight: '1px solid #333',
              '&:last-child': { borderRight: 'none' },
            };

            return (
              <TableRow
                key={m.key}
                sx={{
                  '&:nth-of-type(odd) td': { bgcolor: '#1e1e1e' },
                  '&:nth-of-type(even) td': { bgcolor: '#242424' },
                }}
              >
                <TableCell align="center" sx={{ ...cellSx, ...stickyCol }}>
                  <b>{m.label}</b>
                </TableCell>
                <TableCell align="center" sx={cellSx}>{m.months}</TableCell>
                <TableCell align="center" sx={cellSx}>{m.shares}</TableCell>
                <TableCell align="center" sx={cellSx}>
                  <b>{m.cost}</b>
                </TableCell>
                <TableCell align="center" sx={cellSx}>{m.avgCost}</TableCell>
                <TableCell align="center" sx={{ ...cellSx, fontWeight: 700, color: '#ff6700' }}>
                  {m.targetPrice}
                </TableCell>
                <TableCell align="center" sx={{ ...cellSx, color: m.color }}>
                  <b>{m.profit}</b>
                </TableCell>
                <TableCell align="center" sx={{ ...cellSx, color: m.color, fontWeight: 700 }}>
                  {m.profitRate}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
