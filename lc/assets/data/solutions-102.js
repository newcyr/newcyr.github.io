/* 章节 102 题解 */
window.OLC_SOLUTIONS = Object.assign(window.OLC_SOLUTIONS || {}, {
  'P5718': {
    points: ['for'],
    idea: '读入 n 后循环 n 次，用一个初值足够大的变量记录当前最小值，每读入一个数就更新。最后输出该最小值即可。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int mn = 1001;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        if (x < mn) mn = x;
    }
    cout << mn << endl;
    return 0;
}`
  },
  'P5719': {
    points: ['for'],
    idea: '从 1 到 n 枚举，按能否被 k 整除分别累加和与个数。两类个数都不为 0，直接用和除以个数，保留一位小数输出。',
    code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    long long sa = 0, sb = 0;
    int ca = 0, cb = 0;
    for (int i = 1; i <= n; i++) {
        if (i % k == 0) {
            sa += i;
            ca++;
        } else {
            sb += i;
            cb++;
        }
    }
    cout << fixed << setprecision(1) << (double)sa / ca << " "
         << (double)sb / cb << endl;
    return 0;
}`
  },
  'P5720': {
    points: ['while'],
    idea: '第一天长度为 a，之后每天整除 2。用 while 当长度大于 1 时继续砍半并让天数加一，直到长度变为 1 输出天数。',
    code: `#include <iostream>
using namespace std;

int main() {
    long long a;
    cin >> a;
    int day = 1;
    while (a > 1) {
        a /= 2;
        day++;
    }
    cout << day << endl;
    return 0;
}`
  },
  'P5721': {
    points: ['for', 'nested'],
    idea: '第 i 行输出 n-i+1 个数，每行结束换行。数字从 1 连续递增，用 setw(2) 与 setfill(\'0\') 补前导零凑足两位。',
    code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    int cur = 1;
    for (int i = 1; i <= n; i++) {
        for (int j = i; j <= n; j++) {
            cout << setfill('0') << setw(2) << cur;
            cur++;
        }
        cout << endl;
    }
    return 0;
}`
  },
  'P1009': {
    points: ['for', 'nested'],
    idea: 'n ≤ 50 时结果远超 long long，需要用数组按位存放。用 fact 保存当前 i!，每次乘 i 并处理进位，再把 fact 累加到 sum 数组，最后倒序输出。',
    code: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> fact(1, 1), sum(1, 0);
    for (int i = 1; i <= n; i++) {
        int carry = 0;
        for (int j = 0; j < (int)fact.size(); j++) {
            int v = fact[j] * i + carry;
            fact[j] = v % 10;
            carry = v / 10;
        }
        while (carry) {
            fact.push_back(carry % 10);
            carry /= 10;
        }
        if (sum.size() < fact.size()) sum.resize(fact.size(), 0);
        carry = 0;
        for (int j = 0; j < (int)fact.size(); j++) {
            int v = sum[j] + fact[j] + carry;
            sum[j] = v % 10;
            carry = v / 10;
        }
        int j = fact.size();
        while (carry) {
            if (j == (int)sum.size()) sum.push_back(0);
            int v = sum[j] + carry;
            sum[j] = v % 10;
            carry = v / 10;
            j++;
        }
    }
    for (int i = (int)sum.size() - 1; i >= 0; i--) cout << sum[i];
    cout << endl;
    return 0;
}`
  },
  'P1980': {
    points: ['for', 'digit'],
    idea: '枚举 1 到 n，对每个数不断取个位并整除 10，统计等于 x 的次数。注意前导零不计入，这种逐位拆分的写法天然满足。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n, x;
    cin >> n >> x;
    long long cnt = 0;
    for (int i = 1; i <= n; i++) {
        int t = i;
        while (t > 0) {
            if (t % 10 == x) cnt++;
            t /= 10;
        }
    }
    cout << cnt << endl;
    return 0;
}`
  },
  'P1035': {
    points: ['while'],
    idea: '从 n = 1 开始累加 1/n，直到和严格大于 k。因为 k ≤ 15，n 最多几百万，double 精度足够，最后输出 n。',
    code: `#include <iostream>
using namespace std;

int main() {
    int k;
    cin >> k;
    double s = 0;
    int n = 0;
    while (s <= k) {
        n++;
        s += 1.0 / n;
    }
    cout << n << endl;
    return 0;
}`
  },
  'P2669': {
    points: ['while', 'nested'],
    idea: '按金币数分组：每组连续 coin 天、每天 coin 枚，coin 从 1 递增。外层 while 控制天数未满 k，内层累加当前组，注意最后一组可能提前截断。',
    code: `#include <iostream>
using namespace std;

int main() {
    int k;
    cin >> k;
    int ans = 0, day = 0, coin = 1;
    while (day < k) {
        for (int i = 0; i < coin && day < k; i++) {
            ans += coin;
            day++;
        }
        coin++;
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P5722': {
    points: ['for'],
    idea: '题目不允许用等差数列公式，直接循环 1 到 n 累加即可。n ≤ 100，答案不会超过 int 范围。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int sum = 0;
    for (int i = 1; i <= n; i++) sum += i;
    cout << sum << endl;
    return 0;
}`
  },
  'P5723': {
    points: ['for', 'prime', 'break'],
    idea: '从 2 开始依次判断质数，若加入后总和不超过 L 就装入并输出。一旦加入会超重，就 break 结束。注意 L 很小时可能一个都装不下。',
    code: `#include <iostream>
using namespace std;

int main() {
    int L;
    cin >> L;
    long long sum = 0;
    int cnt = 0;
    for (int x = 2; ; x++) {
        bool ok = true;
        for (int d = 2; d * d <= x; d++) {
            if (x % d == 0) {
                ok = false;
                break;
            }
        }
        if (!ok) continue;
        if (sum + x > L) break;
        sum += x;
        cnt++;
        cout << x << endl;
    }
    cout << cnt << endl;
    return 0;
}`
  },
  'P1217': {
    points: ['for', 'prime', 'digit'],
    idea: '直接枚举 1e8 太大，改为构造回文数：枚举一半前缀，按奇数位和偶数位拼出回文，只检查落在 [a,b] 内的。再逐个试除判断质数，排序输出即可。',
    code: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;

bool isPrime(long long x) {
    if (x < 2) return false;
    if (x % 2 == 0) return x == 2;
    for (long long d = 3; d * d <= x; d += 2)
        if (x % d == 0) return false;
    return true;
}

int main() {
    int a, b;
    cin >> a >> b;
    vector<long long> pal;
    for (int len = 1; len <= 8; len++) {
        int half = (len + 1) / 2;
        long long lo = 1;
        for (int i = 1; i < half; i++) lo *= 10;
        long long hi = lo * 10;
        for (long long h = lo; h < hi; h++) {
            string s = to_string(h), r = s;
            reverse(r.begin(), r.end());
            string p = (len % 2 == 1) ? s + r.substr(1) : s + r;
            long long v = stoll(p);
            if (v >= a && v <= b) pal.push_back(v);
        }
    }
    sort(pal.begin(), pal.end());
    for (long long v : pal)
        if (isPrime(v)) cout << v << endl;
    return 0;
}`
  },
  'P1423': {
    points: ['while'],
    idea: '第一步游 2 米，之后每一步是上一步的 98%。累加每步距离，直到总和达到或超过 s，统计步数输出。',
    code: `#include <iostream>
using namespace std;

int main() {
    double s;
    cin >> s;
    double d = 2, sum = 0;
    int step = 0;
    while (sum < s) {
        sum += d;
        d *= 0.98;
        step++;
    }
    cout << step << endl;
    return 0;
}`
  },
  'P1307': {
    points: ['while', 'digit'],
    idea: '把数字当字符串处理：先记录负号并去掉，再整体反转，然后去掉前导零。若原数是负数且结果不为 0，补上负号输出。',
    code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s;
    cin >> s;
    bool neg = (s[0] == '-');
    if (neg) s = s.substr(1);
    reverse(s.begin(), s.end());
    int i = 0;
    while (i + 1 < (int)s.size() && s[i] == '0') i++;
    s = s.substr(i);
    if (neg && s != "0") cout << '-';
    cout << s << endl;
    return 0;
}`
  },
  'P1720': {
    points: ['for'],
    idea: '题给公式其实就是斐波那契数列。用 f0、f1 两个变量递推，n ≤ 48 时结果仍在 double 能精确表示的整数范围内，最后保留两位小数。',
    code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    double f0 = 0, f1 = 1, f = 0;
    if (n == 0) {
        f = 0;
    } else if (n == 1) {
        f = 1;
    } else {
        for (int i = 2; i <= n; i++) {
            f = f0 + f1;
            f0 = f1;
            f1 = f;
        }
    }
    cout << fixed << setprecision(2) << f << endl;
    return 0;
}`
  },
  'P5724': {
    points: ['for'],
    idea: '循环中同时维护最大值与最小值，最后用最大值减最小值得到极差。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int mx = -1, mn = 1001;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        if (x > mx) mx = x;
        if (x < mn) mn = x;
    }
    cout << mx - mn << endl;
    return 0;
}`
  },
  'P1420': {
    points: ['for'],
    idea: '顺序扫描，若当前数等于前一个数加一，则当前连号长度加一，否则重置为 1。全程记录出现过的最大长度。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long prev;
    cin >> prev;
    int best = 1, cur = 1;
    for (int i = 1; i < n; i++) {
        long long x;
        cin >> x;
        if (x == prev + 1) cur++;
        else cur = 1;
        if (cur > best) best = cur;
        prev = x;
    }
    cout << best << endl;
    return 0;
}`
  },
  'P1075': {
    points: ['for', 'prime'],
    idea: 'n 是两个不同质数的乘积，从小枚举 i 找到第一个能整除 n 的数，它必是较小的质因数。输出 n / i 即为较大的质数。',
    code: `#include <iostream>
using namespace std;

int main() {
    long long n;
    cin >> n;
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            cout << n / i << endl;
            return 0;
        }
    }
    return 0;
}`
  },
  'P5725': {
    points: ['for', 'nested'],
    idea: '先输出 n 行 n 列、连续两位编号的正方形，再输出一个空行；三角形第 i 行有 i 个数，前面补 2*(n-i) 个空格使整体右对齐。',
    code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    int cur = 1;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            cout << setfill('0') << setw(2) << cur;
            cur++;
        }
        cout << endl;
    }
    cout << endl;
    cur = 1;
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j < 2 * (n - i); j++) cout << ' ';
        for (int j = 0; j < i; j++) {
            cout << setfill('0') << setw(2) << cur;
            cur++;
        }
        cout << endl;
    }
    return 0;
}`
  },
  'P5726': {
    points: ['for'],
    idea: '读入时累加总分并记录最大值和最小值，最后减去一个最高分和一个最低分，再除以 n-2，保留两位小数。',
    code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    int sum = 0, mx = -1, mn = 11;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        sum += x;
        if (x > mx) mx = x;
        if (x < mn) mn = x;
    }
    double ans = (double)(sum - mx - mn) / (n - 2);
    cout << fixed << setprecision(2) << ans << endl;
    return 0;
}`
  },
  'P4956': {
    points: ['for', 'nested'],
    idea: '一周共存 7X + 21K，52 周合计 364X + 1092K。要求 N 恰好相等且 X 最大，从 100 向下枚举 X，检查剩余部分能否被 1092 整除即可。',
    code: `#include <iostream>
using namespace std;

int main() {
    int N;
    cin >> N;
    for (int X = 100; X >= 0; X--) {
        int rest = N - 364 * X;
        if (rest > 0 && rest % 1092 == 0) {
            cout << X << endl;
            cout << rest / 1092 << endl;
            return 0;
        }
    }
    return 0;
}`
  },
  'P1089': {
    points: ['for'],
    idea: '逐月模拟：先加 300 元，若不够本月预算就输出 -月份并结束；否则扣掉预算，再把整百部分存入妈妈处。年末手里钱加上存款的 120% 即为答案。',
    code: `#include <iostream>
using namespace std;

int main() {
    int cash = 0, save = 0;
    for (int m = 1; m <= 12; m++) {
        int budget;
        cin >> budget;
        cash += 300;
        if (cash < budget) {
            cout << -m << endl;
            return 0;
        }
        cash -= budget;
        int t = cash / 100;
        save += t * 100;
        cash -= t * 100;
    }
    cout << cash + save + save / 5 << endl;
    return 0;
}`
  }
});
