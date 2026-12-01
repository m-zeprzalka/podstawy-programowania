#include <iostream>
using namespace std;

int main()
{
    int strzaly[3] = {1, 2, 5};
    strzaly[0]++;
    strzaly[2] = strzaly[0] + strzaly[1];
    cout << strzaly[0] << "," << strzaly[1] << "," << strzaly[2] << endl;
    return 0;
}
