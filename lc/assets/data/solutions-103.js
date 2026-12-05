/* 章节 103 题解 */
window.OLC_SOLUTIONS = Object.assign(window.OLC_SOLUTIONS || {}, {
  'P1428': {
    points: ['array', 'traverse'],
    idea: '按顺序读入每只鱼的可爱值。对第 i 只鱼，枚举它左边所有鱼 j < i，统计满足 a[j] < a[i] 的个数。时间复杂度 O(n²)，n ≤ 100 完全够用。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; i++) cin >> a[i];
    for (int i = 0; i < n; i++) {
        int cnt = 0;
        for (int j = 0; j < i; j++) {
            if (a[j] < a[i]) cnt++;
        }
        if (i) cout << " ";
        cout << cnt;
    }
    cout << endl;
    return 0;
}`
  },
  'P1427': {
    points: ['array'],
    idea: '不断读入整数，遇到 0 就停止，把非零数依次存入数组。最后从数组末尾向前输出，即可得到倒序结果。',
    code: `#include <iostream>
using namespace std;

int main() {
    int a[105], n = 0, x;
    while (cin >> x && x != 0) {
        a[n++] = x;
    }
    for (int i = n - 1; i >= 0; i--) {
        if (i != n - 1) cout << " ";
        cout << a[i];
    }
    cout << endl;
    return 0;
}`
  },
  'P5727': {
    points: ['array', 'sim'],
    idea: '按规则模拟：奇数乘 3 加 1，偶数除以 2，直到变成 1，同时把每一步的数存进数组。最后倒序输出整个序列，注意 1 也要输出。',
    code: `#include <iostream>
using namespace std;

int main() {
    long long n;
    cin >> n;
    long long a[100005];
    int cnt = 0;
    a[cnt++] = n;
    while (n != 1) {
        if (n % 2 == 1) n = n * 3 + 1;
        else n /= 2;
        a[cnt++] = n;
    }
    for (int i = cnt - 1; i >= 0; i--) {
        if (i != cnt - 1) cout << " ";
        cout << a[i];
    }
    cout << endl;
    return 0;
}`
  },
  'P1047': {
    points: ['array', 'sim'],
    idea: '用布尔数组标记 0~l 每个位置是否已被移走。对每个区间把其中所有点标记为已移除，重叠部分自动去重。最后统计仍未被标记的位置数。',
    code: `#include <iostream>
using namespace std;

int main() {
    int l, m;
    cin >> l >> m;
    static bool cut[10005];
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        for (int j = u; j <= v; j++) cut[j] = true;
    }
    int ans = 0;
    for (int i = 0; i <= l; i++) {
        if (!cut[i]) ans++;
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P5728': {
    points: ['array', 'traverse'],
    idea: '读取每人的三科成绩并保存总分。两两枚举所有同学对，若三科分差都不超过 5 且总分差不超过 10，则答案加一。N ≤ 1000，O(N²) 可以接受。',
    code: `#include <iostream>
#include <cmath>
using namespace std;

int main() {
    int n;
    cin >> n;
    int c[1005], ma[1005], e[1005], sum[1005];
    for (int i = 0; i < n; i++) {
        cin >> c[i] >> ma[i] >> e[i];
        sum[i] = c[i] + ma[i] + e[i];
    }
    int ans = 0;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (abs(c[i] - c[j]) <= 5 && abs(ma[i] - ma[j]) <= 5 &&
                abs(e[i] - e[j]) <= 5 && abs(sum[i] - sum[j]) <= 10) {
                ans++;
            }
        }
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P5729': {
    points: ['array', 'sim'],
    idea: '开一个三维布尔数组表示每个小方块是否已被蒸发。每次切割把长方体范围内的格子全部标记，最后统计未被标记的格子数。体积最大 20³ = 8000，直接模拟即可。',
    code: `#include <iostream>
using namespace std;

int main() {
    int w, x, h;
    cin >> w >> x >> h;
    static bool gone[25][25][25];
    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        int x1, y1, z1, x2, y2, z2;
        cin >> x1 >> y1 >> z1 >> x2 >> y2 >> z2;
        for (int a = x1; a <= x2; a++)
            for (int b = y1; b <= y2; b++)
                for (int c = z1; c <= z2; c++)
                    gone[a][b][c] = true;
    }
    int ans = 0;
    for (int a = 1; a <= w; a++)
        for (int b = 1; b <= x; b++)
            for (int c = 1; c <= h; c++)
                if (!gone[a][b][c]) ans++;
    cout << ans << endl;
    return 0;
}`
  },
  'P2550': {
    points: ['bucket', 'array'],
    idea: '用桶记录 7 个中奖号码。每张彩票统计命中个数 c，答案数组 ans[c] 加一。最后按特等奖到六等奖的顺序输出 ans[7] 到 ans[1]。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    bool win[35] = {false};
    for (int i = 0; i < 7; i++) {
        int t;
        cin >> t;
        win[t] = true;
    }
    int ans[8] = {0};
    for (int i = 0; i < n; i++) {
        int cnt = 0;
        for (int j = 0; j < 7; j++) {
            int t;
            cin >> t;
            if (win[t]) cnt++;
        }
        if (cnt > 0) ans[cnt]++;
    }
    for (int k = 7; k >= 1; k--) {
        if (k != 7) cout << " ";
        cout << ans[k];
    }
    cout << endl;
    return 0;
}`
  },
  'P2615': {
    points: ['matrix', 'sim'],
    idea: '按题目四条规则模拟填数：记录上一个数的位置，依情况移到最后一行的右一列、第一列的上一行、正下方或右上角。注意右上角已被占用时要改填正下方。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[40][40] = {0};
    int r = 0, c = n / 2;
    a[r][c] = 1;
    for (int k = 2; k <= n * n; k++) {
        if (r == 0 && c != n - 1) {
            r = n - 1;
            c = c + 1;
        } else if (r != 0 && c == n - 1) {
            r = r - 1;
            c = 0;
        } else if (r == 0 && c == n - 1) {
            r = r + 1;
        } else {
            if (a[r - 1][c + 1] == 0) {
                r = r - 1;
                c = c + 1;
            } else {
                r = r + 1;
            }
        }
        a[r][c] = k;
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (j) cout << " ";
            cout << a[i][j];
        }
        cout << endl;
    }
    return 0;
}`
  },
  'P5730': {
    points: ['sim', 'array'],
    idea: '把 0~9 每个数字的 5×3 点阵预先存成字符串表。按行输出时，逐位输出对应行，并在相邻数字之间补一列点。每行结束换行即可。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    string s;
    cin >> n >> s;
    string pat[10][5] = {
        {"XXX", "X.X", "X.X", "X.X", "XXX"},
        {"..X", "..X", "..X", "..X", "..X"},
        {"XXX", "..X", "XXX", "X..", "XXX"},
        {"XXX", "..X", "XXX", "..X", "XXX"},
        {"X.X", "X.X", "XXX", "..X", "..X"},
        {"XXX", "X..", "XXX", "..X", "XXX"},
        {"XXX", "X..", "XXX", "X.X", "XXX"},
        {"XXX", "..X", "..X", "..X", "..X"},
        {"XXX", "X.X", "XXX", "X.X", "XXX"},
        {"XXX", "X.X", "XXX", "..X", "XXX"}
    };
    for (int row = 0; row < 5; row++) {
        for (int i = 0; i < n; i++) {
            cout << pat[s[i] - '0'][row];
            if (i != n - 1) cout << ".";
        }
        cout << endl;
    }
    return 0;
}`
  },
  'P1554': {
    points: ['sim', 'bucket'],
    idea: '依次枚举 [M, N] 中的每个整数，反复取末位数字并计数，再去掉末位。由于 N−M ≤ 5×10⁵，逐个数拆位不会超时。',
    code: `#include <iostream>
using namespace std;

int main() {
    long long m, n;
    cin >> m >> n;
    long long cnt[10] = {0};
    for (long long x = m; x <= n; x++) {
        long long t = x;
        while (t > 0) {
            cnt[t % 10]++;
            t /= 10;
        }
    }
    for (int i = 0; i < 10; i++) {
        if (i) cout << " ";
        cout << cnt[i];
    }
    cout << endl;
    return 0;
}`
  },
  'P2141': {
    points: ['bucket', 'sim'],
    idea: '先用双重循环枚举所有不同的两数之和，用布尔数组标记这些和。再遍历集合，若某个数被标记过，说明它能由另外两个数相加得到，答案加一。集合中数互不相同，避免重复计数。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    static bool exist[20005];
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int s = a[i] + a[j];
            if (s <= 20000) exist[s] = true;
        }
    }
    int ans = 0;
    for (int i = 0; i < n; i++) {
        if (exist[a[i]]) ans++;
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P1614': {
    points: ['array', 'traverse'],
    idea: '先求前 m 个数的和，然后用滑动窗口不断加上新数、减去最左的数，维护最小和。注意 m 可能为 0，此时答案为 0。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    int a[3005];
    for (int i = 0; i < n; i++) cin >> a[i];
    if (m == 0) {
        cout << 0 << endl;
        return 0;
    }
    long long sum = 0;
    for (int i = 0; i < m; i++) sum += a[i];
    long long ans = sum;
    for (int i = m; i < n; i++) {
        sum += a[i] - a[i - m];
        if (sum < ans) ans = sum;
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P2911': {
    points: ['bucket', 'sim'],
    idea: '三重循环枚举三个骰子的所有点数组合，用桶统计每个和出现的次数。最后从最小和开始找出现次数最多的和，严格大于才更新即可保证结果最小。',
    code: `#include <iostream>
using namespace std;

int main() {
    int s1, s2, s3;
    cin >> s1 >> s2 >> s3;
    int cnt[85] = {0};
    for (int i = 1; i <= s1; i++)
        for (int j = 1; j <= s2; j++)
            for (int k = 1; k <= s3; k++)
                cnt[i + j + k]++;
    int best = 0, bestCnt = -1;
    for (int s = 3; s <= s1 + s2 + s3; s++) {
        if (cnt[s] > bestCnt) {
            bestCnt = cnt[s];
            best = s;
        }
    }
    cout << best << endl;
    return 0;
}`
  },
  'P1161': {
    points: ['sim', 'array'],
    idea: '把 a 放大 10⁶ 倍存成整数，避免浮点误差，floor(k·a) 用整数除法精确求出。每次操作对相应编号的灯做异或翻转，最后找出仍亮着的那盏灯。总操作次数不超过 2×10⁶。',
    code: `#include <iostream>
#include <cmath>
using namespace std;

int main() {
    int n;
    cin >> n;
    const int MAXN = 2000005;
    static char state[MAXN];
    for (int i = 0; i < n; i++) {
        double a;
        int t;
        cin >> a >> t;
        long long A = llround(a * 1000000.0);
        for (int k = 1; k <= t; k++) {
            long long idx = (long long)k * A / 1000000;
            if (idx < MAXN) state[idx] ^= 1;
        }
    }
    for (int i = 1; i < MAXN; i++) {
        if (state[i]) {
            cout << i << endl;
            break;
        }
    }
    return 0;
}`
  },
  'P5731': {
    points: ['matrix', 'sim'],
    idea: '用上下左右四个边界模拟顺时针螺旋填数：先填上边，再填右边、下边、左边，每填完一条边就收缩对应边界。最后按每个数占 3 个字符的格式输出。',
    code: `#include <iostream>
#include <cstdio>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[10][10] = {0};
    int top = 0, bottom = n - 1, left = 0, right = n - 1;
    int num = 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) a[top][j] = num++;
        top++;
        for (int i = top; i <= bottom; i++) a[i][right] = num++;
        right--;
        if (top <= bottom) {
            for (int j = right; j >= left; j--) a[bottom][j] = num++;
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; i--) a[i][left] = num++;
            left++;
        }
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            printf("%3d", a[i][j]);
        }
        printf("\\n");
    }
    return 0;
}`
  },
  'P5732': {
    points: ['array', 'sim'],
    idea: '用二维数组递推，每行首尾为 1，中间元素等于上一行相邻两数之和。按行依次输出前 n 行即可。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[25][25] = {0};
    for (int i = 0; i < n; i++) {
        a[i][0] = 1;
        for (int j = 1; j <= i; j++) {
            a[i][j] = a[i - 1][j - 1] + a[i - 1][j];
        }
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j <= i; j++) {
            if (j) cout << " ";
            cout << a[i][j];
        }
        cout << endl;
    }
    return 0;
}`
  },
  'P1789': {
    points: ['matrix', 'sim'],
    idea: '把火把的 13 个照亮格和萤石的 5×5 范围预先存成偏移量，逐个标记到 n×n 网格上。统计既没有光照也没有放置物品的格子数，即为会生成怪物的点数。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n, m, k;
    cin >> n >> m >> k;
    static bool lit[105][105];
    int torchOff[13][2] = {
        {-2, 0},
        {-1, -1}, {-1, 0}, {-1, 1},
        {0, -2}, {0, -1}, {0, 0}, {0, 1}, {0, 2},
        {1, -1}, {1, 0}, {1, 1},
        {2, 0}
    };
    for (int i = 0; i < m; i++) {
        int x, y;
        cin >> x >> y;
        for (int d = 0; d < 13; d++) {
            int nx = x + torchOff[d][0], ny = y + torchOff[d][1];
            if (nx >= 1 && nx <= n && ny >= 1 && ny <= n) lit[nx][ny] = true;
        }
    }
    for (int i = 0; i < k; i++) {
        int x, y;
        cin >> x >> y;
        for (int dx = -2; dx <= 2; dx++)
            for (int dy = -2; dy <= 2; dy++) {
                int nx = x + dx, ny = y + dy;
                if (nx >= 1 && nx <= n && ny >= 1 && ny <= n) lit[nx][ny] = true;
            }
    }
    int ans = 0;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++)
            if (!lit[i][j]) ans++;
    cout << ans << endl;
    return 0;
}`
  },
  'P1319': {
    points: ['array', 'sim'],
    idea: '先读入 N，然后依次读入交替表示 0 和 1 连续个数的数字。按顺序把这些 0/1 铺满 N×N 的矩阵，每输出 N 个数字就换行。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int val = 0;
    int printed = 0;
    int x;
    while (cin >> x) {
        for (int i = 0; i < x; i++) {
            cout << val;
            printed++;
            if (printed % n == 0) cout << endl;
        }
        val ^= 1;
    }
    return 0;
}`
  },
  'P1320': {
    points: ['sim', 'array'],
    idea: '读入 N 行点阵拼成一维 01 串，先输出 N。再从 0 开始统计每一段连续相同字符的长度，遇到字符变化就输出当前长度并切换目标字符。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string first;
    cin >> first;
    int n = first.size();
    string s = first;
    for (int i = 1; i < n; i++) {
        string t;
        cin >> t;
        s += t;
    }
    cout << n;
    char expect = '0';
    int cnt = 0;
    for (char ch : s) {
        if (ch == expect) {
            cnt++;
        } else {
            cout << " " << cnt;
            cnt = 1;
            expect = ch;
        }
    }
    cout << " " << cnt << endl;
    return 0;
}`
  },
  'P1205': {
    points: ['matrix', 'sim'],
    idea: '实现顺时针旋转 90° 和水平镜像两个基本操作，按编号 1~7 依次生成候选图案并与目标比较。由于要求编号最小，从 1 开始顺序判断，第一个匹配的就是答案。',
    code: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

int N;

vector<string> rot90(const vector<string>& a) {
    vector<string> b(N, string(N, ' '));
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++)
            b[j][N - 1 - i] = a[i][j];
    return b;
}

vector<string> reflect(const vector<string>& a) {
    vector<string> b = a;
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++)
            b[i][N - 1 - j] = a[i][j];
    return b;
}

int main() {
    cin >> N;
    vector<string> a(N), b(N);
    for (int i = 0; i < N; i++) cin >> a[i];
    for (int i = 0; i < N; i++) cin >> b[i];

    vector<string> t = rot90(a);
    if (t == b) { cout << 1 << endl; return 0; }
    t = rot90(t);
    if (t == b) { cout << 2 << endl; return 0; }
    t = rot90(t);
    if (t == b) { cout << 3 << endl; return 0; }

    t = reflect(a);
    if (t == b) { cout << 4 << endl; return 0; }

    vector<string> r = rot90(t);
    if (r == b) { cout << 5 << endl; return 0; }
    r = rot90(r);
    if (r == b) { cout << 5 << endl; return 0; }
    r = rot90(r);
    if (r == b) { cout << 5 << endl; return 0; }

    if (a == b) { cout << 6 << endl; return 0; }
    cout << 7 << endl;
    return 0;
}`
  }
});
