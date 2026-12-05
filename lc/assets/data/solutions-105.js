/* 章节 105 题解 */
window.OLC_SOLUTIONS = Object.assign(window.OLC_SOLUTIONS || {}, {
  'P5735': {
    points: ['func'],
    idea: '把两点间距离封装成一个函数 dist，公式为 sqrt((x2-x1)^2+(y2-y1)^2)。分别求出三条边的长度再相加，最后用 fixed 与 setprecision(2) 保留两位小数。',
    code: `#include <iostream>
#include <cmath>
#include <iomanip>
using namespace std;

double dist(double x1, double y1, double x2, double y2) {
    return sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));
}

int main() {
    double x1, y1, x2, y2, x3, y3;
    cin >> x1 >> y1 >> x2 >> y2 >> x3 >> y3;
    double ans = dist(x1, y1, x2, y2) + dist(x2, y2, x3, y3) + dist(x3, y3, x1, y1);
    cout << fixed << setprecision(2) << ans << endl;
    return 0;
}`
  },
  'P5736': {
    points: ['func'],
    idea: '写一个 isPrime 函数，用试除法从 2 枚举到 sqrt(x) 判断质数。先把 n 个数全部存入数组，再依次检查并输出其中的质数。注意 1 不是质数。',
    code: `#include <iostream>
using namespace std;

bool isPrime(int x) {
    if (x < 2) return false;
    for (int i = 2; i * i <= x; i++)
        if (x % i == 0) return false;
    return true;
}

int main() {
    int n, a[105];
    cin >> n;
    for (int i = 0; i < n; i++) cin >> a[i];
    bool first = true;
    for (int i = 0; i < n; i++) {
        if (isPrime(a[i])) {
            if (!first) cout << ' ';
            cout << a[i];
            first = false;
        }
    }
    cout << endl;
    return 0;
}`
  },
  'P5737': {
    points: ['func'],
    idea: '把闰年判断封装成 isLeap 函数：能被 4 整除且不能被 100 整除，或者能被 400 整除。第一遍统计区间内闰年个数，第二遍按顺序输出所有闰年。',
    code: `#include <iostream>
using namespace std;

bool isLeap(int y) {
    return (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0);
}

int main() {
    int x, y;
    cin >> x >> y;
    int cnt = 0;
    for (int i = x; i <= y; i++)
        if (isLeap(i)) cnt++;
    cout << cnt << endl;
    bool first = true;
    for (int i = x; i <= y; i++) {
        if (isLeap(i)) {
            if (!first) cout << ' ';
            cout << i;
            first = false;
        }
    }
    cout << endl;
    return 0;
}`
  },
  'P5738': {
    points: ['func'],
    idea: '把一位选手的得分计算封装成函数：读入 m 个分数，同时求和、最小值和最大值，去掉一个最高一个最低后求平均。对所有选手取最大值，最后保留两位小数输出。',
    code: `#include <iostream>
#include <iomanip>
#include <algorithm>
using namespace std;

double bestScore(int m) {
    int sum = 0, mn = 11, mx = -1;
    for (int i = 0; i < m; i++) {
        int v;
        cin >> v;
        sum += v;
        mn = min(mn, v);
        mx = max(mx, v);
    }
    return (double)(sum - mn - mx) / (m - 2);
}

int main() {
    int n, m;
    cin >> n >> m;
    double ans = 0;
    for (int i = 0; i < n; i++)
        ans = max(ans, bestScore(m));
    cout << fixed << setprecision(2) << ans << endl;
    return 0;
}`
  },
  'P5739': {
    points: ['recur', 'func'],
    idea: '用递归实现阶乘：n ≤ 1 时返回 1，否则返回 n * fact(n-1)。数据保证 n ≤ 12，12! = 479001600，用 long long 保存更稳妥。',
    code: `#include <iostream>
using namespace std;

long long fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}

int main() {
    int n;
    cin >> n;
    cout << fact(n) << endl;
    return 0;
}`
  },
  'P5461': {
    points: ['recur'],
    idea: '先把整个方阵初始化为 1，再用递归分治：对当前边长为 len 的方块，把左上角四分之一全部置 0，然后对剩余三个小方块递归处理，直到 len = 1。递归生成的结构恰好符合赦免规则。',
    code: `#include <iostream>
using namespace std;

int n, a[1030][1030];

void solve(int x, int y, int len) {
    if (len == 1) return;
    int h = len / 2;
    for (int i = x; i < x + h; i++)
        for (int j = y; j < y + h; j++)
            a[i][j] = 0;
    solve(x, y + h, h);
    solve(x + h, y, h);
    solve(x + h, y + h, h);
}

int main() {
    cin >> n;
    int size = 1 << n;
    for (int i = 0; i < size; i++)
        for (int j = 0; j < size; j++)
            a[i][j] = 1;
    solve(0, 0, size);
    for (int i = 0; i < size; i++) {
        for (int j = 0; j < size; j++) {
            if (j) cout << ' ';
            cout << a[i][j];
        }
        cout << endl;
    }
    return 0;
}`
  },
  'P5740': {
    points: ['struct'],
    idea: '用结构体保存姓名、三科成绩，并提供成员函数 total 计算总分。边读入边比较，只有总分严格更大时才更新答案，这样能自然保证并列时输出靠前的那位。',
    code: `#include <iostream>
#include <string>
using namespace std;

struct Student {
    string name;
    int ch, ma, en;
    int total() const { return ch + ma + en; }
};

int main() {
    int n;
    cin >> n;
    Student best;
    int bestSum = -1;
    for (int i = 0; i < n; i++) {
        Student s;
        cin >> s.name >> s.ch >> s.ma >> s.en;
        if (s.total() > bestSum) {
            bestSum = s.total();
            best = s;
        }
    }
    cout << best.name << " " << best.ch << " " << best.ma << " " << best.en << endl;
    return 0;
}`
  },
  'P5741': {
    points: ['struct', 'scope'],
    idea: '把每名学生的姓名和三科成绩存入结构体数组。因为输入已按字典序给出，只需用双重循环枚举 i < j 的组合，依次判断三科分差是否都不超过 5、总分分差是否不超过 10，满足就按顺序输出。',
    code: `#include <iostream>
#include <string>
#include <cmath>
using namespace std;

struct Student {
    string name;
    int ch, ma, en;
    int total() const { return ch + ma + en; }
};

Student s[1005];

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++)
        cin >> s[i].name >> s[i].ch >> s[i].ma >> s[i].en;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (abs(s[i].ch - s[j].ch) <= 5 &&
                abs(s[i].ma - s[j].ma) <= 5 &&
                abs(s[i].en - s[j].en) <= 5 &&
                abs(s[i].total() - s[j].total()) <= 10) {
                cout << s[i].name << " " << s[j].name << endl;
            }
        }
    }
    return 0;
}`
  },
  'P5742': {
    points: ['struct', 'func'],
    idea: '结构体中保存学号、学业成绩、素质拓展成绩，并用成员函数返回两科总分、判断是否优秀。为避免浮点误差，把综合分数比较改写成 a*7 + b*3 ≥ 800，优秀条件是总分 > 140 且该不等式成立。',
    code: `#include <iostream>
using namespace std;

struct Student {
    int id, a, b;
    int total() const { return a + b; }
    bool excellent() const {
        return total() > 140 && a * 7 + b * 3 >= 800;
    }
};

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        Student s;
        cin >> s.id >> s.a >> s.b;
        if (s.excellent()) cout << "Excellent" << endl;
        else cout << "Not excellent" << endl;
    }
    return 0;
}`
  },
  'P1075': {
    points: ['func', 'for', 'prime'],
    idea: 'n 是两个不同质数的乘积，因此从 2 开始找最小的因子 i。第一个找到的因子就是较小的质数，n / i 就是较大的质数。枚举到 sqrt(n) 即可，n ≤ 2×10^9 要用 long long。',
    code: `#include <iostream>
using namespace std;

long long largerPrime(long long n) {
    for (long long i = 2; i * i <= n; i++)
        if (n % i == 0) return n / i;
    return n;
}

int main() {
    long long n;
    cin >> n;
    cout << largerPrime(n) << endl;
    return 0;
}`
  },
  'P1304': {
    points: ['func'],
    idea: '写一个 isPrime 函数，然后从 4 到 N 依次枚举每个偶数 e。对每个 e 从 2 开始尝试第一个加数 p，若 p 与 e-p 都是质数就立即输出，这样第一个加数一定最小。',
    code: `#include <iostream>
using namespace std;

bool isPrime(int x) {
    if (x < 2) return false;
    for (int i = 2; i * i <= x; i++)
        if (x % i == 0) return false;
    return true;
}

int main() {
    int N;
    cin >> N;
    for (int e = 4; e <= N; e += 2) {
        for (int p = 2; p <= e / 2; p++) {
            if (isPrime(p) && isPrime(e - p)) {
                cout << e << "=" << p << "+" << e - p << endl;
                break;
            }
        }
    }
    return 0;
}`
  },
  'P1217': {
    points: ['func', 'for', 'prime', 'digit'],
    idea: '直接枚举到 10^8 太慢，改为构造回文数：枚举前缀 i，把 i 去掉末位后镜像拼接即可得到奇数位回文数，范围覆盖到 7 位。偶数位回文数都能被 11 整除，除 11 本身外都不是质数，因此只需额外补上 11。最后排序并逐个判断是否在区间内且为质数。',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

bool isPrime(long long x) {
    if (x < 2) return false;
    for (long long i = 2; i * i <= x; i++)
        if (x % i == 0) return false;
    return true;
}

int main() {
    long long a, b;
    cin >> a >> b;
    vector<long long> pal;
    pal.push_back(11);
    for (int i = 1; i <= 9999; i++) {
        long long p = i, x = i / 10;
        while (x > 0) {
            p = p * 10 + x % 10;
            x /= 10;
        }
        if (p <= b) pal.push_back(p);
    }
    sort(pal.begin(), pal.end());
    for (long long p : pal)
        if (p >= a && p <= b && isPrime(p)) cout << p << endl;
    return 0;
}`
  },
  'P2415': {
    points: ['recur'],
    idea: '每个元素会出现在 2^(n-1) 个子集中，所以答案就是所有元素之和乘以 2^(n-1)。用递归函数 pow2 计算这个幂，输入用 while(cin >> x) 读到文件结束，n ≤ 30 时结果在 long long 范围内。',
    code: `#include <iostream>
using namespace std;

long long pow2(int k) {
    if (k == 0) return 1;
    return 2 * pow2(k - 1);
}

int main() {
    long long sum = 0, x;
    int n = 0;
    while (cin >> x) {
        sum += x;
        n++;
    }
    cout << sum * pow2(n - 1) << endl;
    return 0;
}`
  },
  'P5743': {
    points: ['recur'],
    idea: '倒推更简单：第 n 天早上剩 1 个，那么前一天的数量是 (今天数量 + 1) × 2。用递归表达 peach(days)：days = 1 时返回 1，否则返回 (peach(days-1) + 1) × 2，最后 peach(n) 就是最初买的桃子数。',
    code: `#include <iostream>
using namespace std;

int peaches(int days) {
    if (days == 1) return 1;
    return (peaches(days - 1) + 1) * 2;
}

int main() {
    int n;
    cin >> n;
    cout << peaches(n) << endl;
    return 0;
}`
  },
  'P5744': {
    points: ['struct', 'func'],
    idea: '用结构体保存姓名、年龄和成绩，再写一个 train 函数接收结构体并返回培训后的结构体：年龄加 1，成绩乘以 1.2 并封顶 600。成绩是 5 的倍数，写成 score * 12 / 10 可避免浮点误差。',
    code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

struct Student {
    string name;
    int age;
    int score;
};

Student train(Student s) {
    s.age += 1;
    s.score = min(600, s.score * 12 / 10);
    return s;
}

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        Student s;
        cin >> s.name >> s.age >> s.score;
        s = train(s);
        cout << s.name << " " << s.age << " " << s.score << endl;
    }
    return 0;
}`
  }
});
