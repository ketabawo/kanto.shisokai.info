<script lang="ts">
  import { onMount } from 'svelte';
  import { Chart, registerables } from 'chart.js';
  import ParticipantsChart from './ParticipantsChart.svelte';

  Chart.register(...registerables);

  let participationCanvas: HTMLCanvasElement;
  let distributionCanvas: HTMLCanvasElement;
  let frequencyCanvas: HTMLCanvasElement;

  let participationChart: Chart;
  let distributionChart: Chart;
  let frequencyChart: Chart;
  
  let isLoaded = false;
  let openTooltip: string | null = null;

  function toggleTooltip(key: string) {
    openTooltip = openTooltip === key ? null : key;
  }

  const metricDescriptions: Record<string, string> = {
    uniqueUsers: '開催済み全6回（中止の5回目を除く）に一度でも参加したことがある、重複を除いた実人数です。',
    repeatUsers: '2回以上参加したことがある人数です。',
    repeatRate: 'リピート数 ÷ リピートする機会があった人数（直近回の初参加者はまだリピートの機会がないため母数から除外）で算出しています。',
    avgVehicles: '開催済み全6回（中止の5回目を除く）における、1回あたりの平均参加台数です。',
    avgParticipation: '一人あたりの平均参加回数です。直近回の初参加者はまだ参加回数を重ねる機会がないため、リピート率と同様に集計から除外しています。',
    avgDistance: '都道府県庁所在地〜開催地間の直線距離を参加人数で加重平均した概算値です。実際の開催地・居住地とは異なります。'
  };

  const totalUniqueUsers = 64;
  const repeatUsers = 36; // 2回以上参加した人数

  const eventData = {
    events: ['2023', '2024-A', '2024-B', '2025-A', '2026-A', '2026-B'],
    uniqueUsers: [23, 26, 28, 26, 29, 25],
    newUsers: [23, 13, 11, 4, 6, 7],
    returningUsers: [0, 13, 17, 22, 23, 18]
  };

  const avgVehiclesPerEvent = (
    eventData.uniqueUsers.reduce((sum, n) => sum + n, 0) / eventData.uniqueUsers.length
  ).toFixed(1);

  // 直近回の新規参加者はまだリピートする機会がないため、リピート率の母数からは除外する
  const latestEventNewUsers = eventData.newUsers[eventData.newUsers.length - 1];
  const repeatEligibleUsers = totalUniqueUsers - latestEventNewUsers;
  const repeatRate = ((repeatUsers / repeatEligibleUsers) * 100).toFixed(1);

  // 車種別(A=GPZ1000RX, B=ZX-10)の都道府県別人数。各会員は参加回数の多い方の車種に分類
  const prefectureVehicleDistribution: Record<string, { A: number; B: number }> = {
    '神奈川県': { A: 8, B: 12 },
    '東京都': { A: 7, B: 8 },
    '千葉県': { A: 6, B: 7 },
    '埼玉県': { A: 1, B: 3 },
    '静岡県': { A: 0, B: 3 },
    '大阪府': { A: 1, B: 1 },
    '群馬県': { A: 2, B: 0 },
    '山梨県': { A: 1, B: 0 },
    '長野県': { A: 0, B: 1 },
    '新潟県': { A: 0, B: 1 },
    '栃木県': { A: 1, B: 0 },
    '茨城県': { A: 0, B: 1 }
  };

  const prefectureDistribution: Record<string, number> = Object.fromEntries(
    Object.entries(prefectureVehicleDistribution).map(([pref, v]) => [pref, v.A + v.B])
  );

  const participationFrequency = {
    '1回参加': 28,
    '2回参加': 13,
    '3回参加': 7,
    '4回参加': 6,
    '5回参加': 2,
    '6回参加（皆勤）': 8
  };

  // 直近回の新規参加者は参加回数1回分として合計に含まれているため、リピート率と同様に分子・分母から除外する
  const totalParticipationCount = Object.entries(participationFrequency).reduce((sum, [label, count]) => {
    const times = parseInt(label, 10);
    return sum + times * count;
  }, 0);
  const avgParticipationCount = (
    (totalParticipationCount - latestEventNewUsers) / repeatEligibleUsers
  ).toFixed(1);

  // 平均移動距離（目安）：都道府県庁所在地〜開催地（リバティ）の直線距離を人数で加重平均
  // 実際は毎回リバティ開催ではなく起点も県庁所在地（＝実際の自宅）ではないため、あくまで概算
  const venueCoords: [number, number] = [35.47227, 139.411233]; // ライダーズベースリバティ
  const prefectureCapitalCoords: Record<string, [number, number]> = {
    '神奈川県': [35.4478, 139.6425],
    '東京都': [35.6895, 139.6917],
    '千葉県': [35.6073, 140.1065],
    '埼玉県': [35.8617, 139.6455],
    '静岡県': [34.9769, 138.3831],
    '大阪府': [34.6937, 135.5023],
    '群馬県': [36.3911, 139.0608],
    '山梨県': [35.6642, 138.5685],
    '長野県': [36.6513, 138.1810],
    '新潟県': [37.9026, 139.0232],
    '栃木県': [36.5658, 139.8836],
    '茨城県': [36.3418, 140.4468]
  };

  function haversineDistanceKm([lat1, lon1]: [number, number], [lat2, lon2]: [number, number]): number {
    const R = 6371;
    const toRad = (d: number) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  const avgTravelDistance = (
    Object.entries(prefectureDistribution).reduce((sum, [pref, count]) => {
      const coords = prefectureCapitalCoords[pref];
      return sum + haversineDistanceKm(venueCoords, coords) * count;
    }, 0) / totalUniqueUsers
  ).toFixed(1);

  onMount(() => {
    try {
      const ctx1 = participationCanvas.getContext('2d');
      if (ctx1) {
        participationChart = new Chart(ctx1, {
          type: 'bar',
          data: {
            labels: eventData.events,
            datasets: [
              {
                label: '新規参加者',
                data: eventData.newUsers,
                backgroundColor: 'rgba(54, 162, 235, 0.8)',
                borderColor: 'rgb(54, 162, 235)',
                borderWidth: 2
              },
              {
                label: 'リピーター',
                data: eventData.returningUsers,
                backgroundColor: 'rgba(255, 99, 132, 0.8)',
                borderColor: 'rgb(255, 99, 132)',
                borderWidth: 2
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              title: {
                display: true,
                text: 'イベント別参加者内訳',
                font: {
                  size: 16
                }
              },
              legend: {
                display: true,
                position: 'top'
              },
              tooltip: {
                callbacks: {
                  afterLabel: function(context) {
                    const total = eventData.uniqueUsers[context.dataIndex];
                    const percentage = ((context.parsed.y / total) * 100).toFixed(1);
                    return `${percentage}% (合計: ${total}人)`;
                  }
                }
              }
            },
            scales: {
              x: {
                stacked: true
              },
              y: {
                stacked: true,
                beginAtZero: true,
                ticks: {
                  callback: function(value) {
                    return value + '人';
                  }
                }
              }
            }
          }
        });
      }

      const ctx2 = distributionCanvas.getContext('2d');
      if (ctx2) {
        // データを降順にソート
        const sortedPrefecture = Object.entries(prefectureVehicleDistribution)
          .sort((a, b) => (b[1].A + b[1].B) - (a[1].A + a[1].B));

        distributionChart = new Chart(ctx2, {
          type: 'bar',
          data: {
            labels: sortedPrefecture.map(item => item[0]),
            datasets: [
              {
                label: 'GPZ1000RX',
                data: sortedPrefecture.map(item => item[1].A),
                backgroundColor: 'rgba(235, 16, 0, 0.8)',
                borderColor: '#eb1000',
                borderWidth: 2
              },
              {
                label: 'ZX-10',
                data: sortedPrefecture.map(item => item[1].B),
                backgroundColor: 'rgba(51, 51, 51, 0.8)',
                borderColor: '#333',
                borderWidth: 2
              }
            ]
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              title: {
                display: true,
                text: '生息地分布',
                font: {
                  size: 16
                }
              },
              legend: {
                display: true,
                position: 'top'
              },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return `${context.dataset.label}: ${context.parsed.x}人`;
                  },
                  footer: function(items) {
                    const total = items.reduce((sum, item) => sum + item.parsed.x, 0);
                    const percentage = ((total / totalUniqueUsers) * 100).toFixed(1);
                    return `合計: ${total}人 (${percentage}%)`;
                  }
                }
              }
            },
            scales: {
              x: {
                stacked: true,
                beginAtZero: true,
                max: 25,
                ticks: {
                  callback: function(value) {
                    return value + '人';
                  }
                }
              },
              y: {
                stacked: true,
                ticks: {
                  autoSkip: false
                }
              }
            }
          }
        });
      }

      const ctx4 = frequencyCanvas.getContext('2d');
      if (ctx4) {
        frequencyChart = new Chart(ctx4, {
          type: 'pie',
          data: {
            labels: Object.keys(participationFrequency),
            datasets: [{
              data: Object.values(participationFrequency),
              backgroundColor: [
                'rgba(180, 180, 180, 0.8)',
                'rgba(54, 162, 235, 0.8)',
                'rgba(255, 206, 86, 0.8)',
                'rgba(255, 140, 50, 0.8)',
                'rgba(184, 28, 37, 0.9)',
                'rgba(76, 175, 80, 0.9)'
              ],
              borderColor: [
                'rgb(180, 180, 180)',
                'rgb(54, 162, 235)',
                'rgb(255, 206, 86)',
                'rgb(255, 140, 50)',
                'rgb(184, 28, 37)',
                'rgb(76, 175, 80)'
              ],
              borderWidth: 2
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              title: {
                display: true,
                text: '参加回数分布',
                font: {
                  size: 16
                }
              },
              legend: {
                position: 'right',
                labels: {
                  generateLabels: function(chart) {
                    const data = chart.data;
                    if (data.labels && data.labels.length && data.datasets.length) {
                      return data.labels.map((label, i) => {
                        const dataset = data.datasets[0];
                        const value = dataset.data[i] as number;
                        const percentage = ((value / totalUniqueUsers) * 100).toFixed(1);
                        const bgColors = dataset.backgroundColor as string[];
                        const borderColors = dataset.borderColor as string[];
                        return {
                          text: `${label} (${percentage}%)`,
                          fillStyle: bgColors[i],
                          strokeStyle: borderColors[i],
                          lineWidth: typeof dataset.borderWidth === 'number' ? dataset.borderWidth : 2,
                          hidden: false,
                          index: i
                        };
                      });
                    }
                    return [];
                  }
                }
              },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    const label = context.label || '';
                    const value = context.parsed;
                    const percentage = ((value / totalUniqueUsers) * 100).toFixed(1);
                    return `${label}: ${value}人 (${percentage}%)`;
                  }
                }
              }
            }
          }
        });
      }

      isLoaded = true;
    } catch (error) {
      console.error('Chart.js error:', error);
    }
  });
</script>

<svelte:window on:click={() => (openTooltip = null)} />

<div class="statistics-container">
  <div class="header-section">
    <h2 class="main-title">参加者統計データ</h2>
    <div class="summary-card">
      <div class="summary-item">
        <div class="summary-label-row">
          <div class="summary-label">ユニークオーナー数</div>
          <button type="button" class="helpBtn" on:click|stopPropagation={() => toggleTooltip('uniqueUsers')} aria-label="ユニークオーナー数の説明">
            <span class="material-icons">help_outline</span>
          </button>
        </div>
        {#if openTooltip === 'uniqueUsers'}
          <div class="tooltip-box">{metricDescriptions.uniqueUsers}</div>
        {/if}
        <div class="summary-value">{totalUniqueUsers}<span style="font-size: 0.5em; font-weight: normal; margin-left: 4px;">人</span></div>
      </div>
      <div class="summary-item">
        <div class="summary-label-row">
          <div class="summary-label">リピート数（F2以上）</div>
          <button type="button" class="helpBtn" on:click|stopPropagation={() => toggleTooltip('repeatUsers')} aria-label="リピート数の説明">
            <span class="material-icons">help_outline</span>
          </button>
        </div>
        {#if openTooltip === 'repeatUsers'}
          <div class="tooltip-box">{metricDescriptions.repeatUsers}</div>
        {/if}
        <div class="summary-value">{repeatUsers}<span style="font-size: 0.5em; font-weight: normal; margin-left: 4px;">人</span></div>
      </div>
      <div class="summary-item">
        <div class="summary-label-row">
          <div class="summary-label">リピート率</div>
          <button type="button" class="helpBtn" on:click|stopPropagation={() => toggleTooltip('repeatRate')} aria-label="リピート率の説明">
            <span class="material-icons">help_outline</span>
          </button>
        </div>
        {#if openTooltip === 'repeatRate'}
          <div class="tooltip-box">{metricDescriptions.repeatRate}</div>
        {/if}
        <div class="summary-value">{repeatRate}<span style="font-size: 0.5em; font-weight: normal; margin-left: 4px;">%</span></div>
      </div>
      <div class="summary-item">
        <div class="summary-label-row">
          <div class="summary-label">平均参加台数</div>
          <button type="button" class="helpBtn" on:click|stopPropagation={() => toggleTooltip('avgVehicles')} aria-label="平均参加台数の説明">
            <span class="material-icons">help_outline</span>
          </button>
        </div>
        {#if openTooltip === 'avgVehicles'}
          <div class="tooltip-box">{metricDescriptions.avgVehicles}</div>
        {/if}
        <div class="summary-value">{avgVehiclesPerEvent}<span style="font-size: 0.5em; font-weight: normal; margin-left: 4px;">台</span></div>
      </div>
      <div class="summary-item">
        <div class="summary-label-row">
          <div class="summary-label">平均参加回数</div>
          <button type="button" class="helpBtn" on:click|stopPropagation={() => toggleTooltip('avgParticipation')} aria-label="平均参加回数の説明">
            <span class="material-icons">help_outline</span>
          </button>
        </div>
        {#if openTooltip === 'avgParticipation'}
          <div class="tooltip-box">{metricDescriptions.avgParticipation}</div>
        {/if}
        <div class="summary-value">{avgParticipationCount}<span style="font-size: 0.5em; font-weight: normal; margin-left: 4px;">回</span></div>
      </div>
      <div class="summary-item">
        <div class="summary-label-row">
          <div class="summary-label">平均移動距離（目安）</div>
          <button type="button" class="helpBtn" on:click|stopPropagation={() => toggleTooltip('avgDistance')} aria-label="平均移動距離の説明">
            <span class="material-icons">help_outline</span>
          </button>
        </div>
        {#if openTooltip === 'avgDistance'}
          <div class="tooltip-box">{metricDescriptions.avgDistance}</div>
        {/if}
        <div class="summary-value">{avgTravelDistance}<span style="font-size: 0.5em; font-weight: normal; margin-left: 4px;">km</span></div>
      </div>
    </div>
  </div>

  {#if !isLoaded}
    <div class="loading">グラフを読み込み中...</div>
  {/if}

  <div class="charts-grid">
    <ParticipantsChart />

    <div class="chart-wrapper">
      <canvas bind:this={participationCanvas}></canvas>
    </div>

    <div class="chart-wrapper chart-wrapper--distribution">
      <canvas bind:this={distributionCanvas}></canvas>
    </div>

    <div class="chart-wrapper">
      <canvas bind:this={frequencyCanvas}></canvas>
    </div>
  </div>
</div>

<style>
  .statistics-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 40px 0;
  }

  .header-section {
    margin-bottom: 40px;
  }

  .main-title {
    font-size: 2rem;
    font-weight: bold;
    text-align: center;
    margin: 0 0 40px 0;
    color: #333;
  }

  .summary-card {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 16px;
    padding: 0;
    background: transparent;
  }

  .summary-item {
    background: white;
    border-radius: 5px;
    padding: 24px 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    border: 1px solid #e8e8e8;
    transition: all 0.3s ease;
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 100px;
  }

  .summary-item::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    border-radius: 5px 5px 0 0;
    background: linear-gradient(90deg, #b81c25, #ff4d56);
  }

  .summary-item:nth-child(2)::before {
    background: linear-gradient(90deg, #36a2eb, #5cb3ff);
  }

  .summary-item:nth-child(3)::before {
    background: linear-gradient(90deg, #ffce56, #ffd875);
  }

  .summary-item:nth-child(4)::before {
    background: linear-gradient(90deg, #4bc0c0, #6dd5d5);
  }

  .summary-item:nth-child(5)::before {
    background: linear-gradient(90deg, #9966cc, #b388d6);
  }

  .summary-item:nth-child(6)::before {
    background: linear-gradient(90deg, #ff9f40, #ffb870);
  }

  .summary-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  }

  .summary-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
  }

  .summary-label {
    font-size: 0.75rem;
    color: #666;
    font-weight: 500;
    display: block;
    text-align: left;
    white-space: nowrap;
  }

  .helpBtn {
    background: none;
    border: none;
    padding: 0;
    margin: 0;
    cursor: pointer;
    color: #bbb;
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .helpBtn .material-icons {
    font-size: 1.1rem;
  }

  .helpBtn:hover {
    color: #888;
  }

  .tooltip-box {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: 6px;
    background: #333;
    color: #fff;
    font-size: 0.75rem;
    line-height: 1.6;
    padding: 10px 12px;
    border-radius: 4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    z-index: 10;
    text-align: left;
  }

  .summary-value {
    font-size: 2.2rem;
    font-weight: bold;
    color: #333;
    line-height: 1;
    text-align: right;
    margin-top: 12px;
  }

  .charts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    gap: 30px;
    margin-top: 40px;
  }

  .chart-wrapper {
    position: relative;
    height: 350px;
    padding: 20px;
    background: white;
    border-radius: 5px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  }

  .loading {
    text-align: center;
    color: #666;
    padding: 40px;
    font-size: 1.1rem;
  }

  @media (max-width: 768px) {
    .statistics-container {
      padding: 40px 20px;
    }
    
    .summary-card {
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    
    .summary-item {
      padding: 16px 12px;
      min-height: 80px;
    }
    
    .summary-label {
      font-size: 0.75rem;
    }

    .charts-grid {
      grid-template-columns: 1fr;
    }

    .chart-wrapper {
      height: 300px;
    }

    .chart-wrapper--distribution {
      height: 420px;
    }

    .main-title {
      font-size: 2rem;
    }

    .summary-value {
      font-size: 1.5rem;
    }
  }
</style>