#include <iostream>
using namespace std;

int main()
{
    int t[2][3] = {
        {1, 2, 3},
        {4, 5, 6}
    };
    cout << t[0][2] << " " << t[1][0] << " " << t[1][2] - t[0][1] << endl;
    return 0;
}
