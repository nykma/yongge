import { useState, useMemo, type ChangeEvent } from 'react';
import './App.css';

// Define the structure for a single metric with a time period
type Period = 'daily' | 'monthly' | 'yearly';

interface Metric {
  value: number;
  period: Period;
}

// Define the structure for our business data
interface BusinessMetrics {
  revenue: Metric;
  grossMarginRate: number; // This is a rate, no period needed
  rent: Metric;
  labor: Metric;
  utilities: Metric;
}

const getDailyValue = (metric: Metric): number => {
  switch (metric.period) {
    case 'daily':
      return metric.value;
    case 'monthly':
      return metric.value / 30;
    case 'yearly':
      return metric.value / 365;
    default:
      return 0;
  }
};

const convertDailyValueToPeriod = (dailyValue: number, targetPeriod: Period): number => {
  switch (targetPeriod) {
    case 'daily':
      return dailyValue;
    case 'monthly':
      return dailyValue * 30;
    case 'yearly':
      return dailyValue * 365;
    default:
      return 0;
  }
};

// A component to render and manage one column of the table
const BusinessColumn = ({ title, initialData }: { title: string; initialData: BusinessMetrics }) => {
  const [data, setData] = useState<BusinessMetrics>(initialData);

  const handleValueChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'grossMarginRate') {
      setData(prevData => ({
        ...prevData,
        grossMarginRate: Number(value),
      }));
    } else {
      setData(prevData => ({
        ...prevData,
        [name]: { ...prevData[name as keyof BusinessMetrics] as Metric, value: Number(value) },
      }));
    }
  };

  const handlePeriodChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    const metricName = name.replace('Period', '') as keyof BusinessMetrics;
    const currentMetric = data[metricName] as Metric;
    const newPeriod = value as Period;

    const currentDailyValue = getDailyValue(currentMetric);
    const newValue = parseFloat(convertDailyValueToPeriod(currentDailyValue, newPeriod).toFixed(1));

    setData(prevData => ({
        ...prevData,
        [metricName]: { value: newValue, period: newPeriod },
      }));
  };

  const calculated = useMemo(() => {
    const dailyRevenue = getDailyValue(data.revenue);
    const dailyRent = getDailyValue(data.rent);
    const dailyLabor = getDailyValue(data.labor);
    const dailyUtilities = getDailyValue(data.utilities);
    
    const grossProfit = dailyRevenue * data.grossMarginRate;
    const fixedCosts = dailyRent + dailyLabor + dailyUtilities;
    const breakEvenPoint = data.grossMarginRate > 0 ? fixedCosts / data.grossMarginRate : 0;
    const netProfit = grossProfit - fixedCosts;
    return { grossProfit, fixedCosts, breakEvenPoint, netProfit };
  }, [data]);

  const formatNumber = (num: number) => {
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const renderInputWithPeriod = (name: keyof BusinessMetrics, label: string) => {
    const metric = data[name] as Metric;
    return (
      <tr>
        <td>{label}</td>
        <td>
          <div className="input-group">
            <input type="number" name={name} value={metric.value} onChange={handleValueChange} />
            <select name={`${name}Period`} value={metric.period} onChange={handlePeriodChange}>
              <option value="daily">每日</option>
              <option value="monthly">每月</option>
              <option value="yearly">每年</option>
            </select>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="table-column">
      <h2>{title}</h2>
      <table>
        <tbody>
          {renderInputWithPeriod('revenue', '营业额')}
          <tr>
            <td>毛利率</td>
            <td>
              <div className="input-group">
                <input type="number" step="0.01" name="grossMarginRate" value={data.grossMarginRate} onChange={handleValueChange} />
              </div>
            </td>
          </tr>
          <tr>
            <td>毛利 (每日)</td>
            <td>{formatNumber(calculated.grossProfit)}</td>
          </tr>
          {renderInputWithPeriod('rent', '房租')}
          {renderInputWithPeriod('labor', '人工')}
          {renderInputWithPeriod('utilities', '水/电/物业')}
          <tr>
            <td>固定成本 (每日)</td>
            <td>{formatNumber(calculated.fixedCosts)}</td>
          </tr>
          <tr className="separator">
            <td colSpan={2}></td>
          </tr>
          <tr>
            <td>保本线 (每日)</td>
            <td>{formatNumber(calculated.breakEvenPoint)}</td>
          </tr>
          <tr>
            <td>纯利润 (每日)</td>
            <td className={calculated.netProfit < 0 ? 'negative' : 'positive'}>{formatNumber(calculated.netProfit)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

function App() {
  const currentData: BusinessMetrics = {
    revenue: { value: 3000, period: 'daily' }, // Original 3000, assumed daily
    grossMarginRate: 0.5,
    rent: { value: parseFloat((1000 / 30).toFixed(1)), period: 'daily' }, // Original 1000, assumed monthly, so daily is 1000/30
    labor: { value: parseFloat((866 / 30).toFixed(1)), period: 'daily' },   // Original 866, assumed monthly, so daily is 866/30
    utilities: { value: parseFloat((140 / 30).toFixed(1)), period: 'daily' }, // Original 140, assumed monthly, so daily is 140/30
  };

  const adjustedData: BusinessMetrics = {
    revenue: { value: 1000, period: 'daily' }, // Original 1000, assumed daily
    grossMarginRate: 0.55,
    rent: { value: parseFloat((106 / 30).toFixed(1)), period: 'daily' }, // Original 106, assumed monthly, so daily is 106/30
    labor: { value: parseFloat((400 / 30).toFixed(1)), period: 'daily' },   // Original 400, assumed monthly, so daily is 400/30
    utilities: { value: parseFloat((70 / 30).toFixed(1)), period: 'daily' }, // Original 70, assumed monthly, so daily is 70/30
  };

  return (
    <div className="app-container">
      <h1>这家餐饮店能救吗？</h1>
      <div className="tables-container">
        <BusinessColumn title="现状" initialData={currentData} />
        <BusinessColumn title="调整后" initialData={adjustedData} />
      </div>
    </div>
  );
}

export default App;
