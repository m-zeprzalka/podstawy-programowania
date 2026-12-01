#include <iostream>
using namespace std;

int main()
{
    const int ROZMIAR = 4;
    int druzyna[ROZMIAR] = {30, 25, 40, 18};   // życie drużyny

    for (int i = 0; i <= ROZMIAR; i++)
    {
        cout << druzyna[i] << " ";
    }
    cout << endl;
    return 0;
}
