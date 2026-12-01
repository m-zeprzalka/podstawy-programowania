#include <iostream>
using namespace std;

int main()
{
    int i = 0;
    while (true)
    {
        i++;
        if (i % 2 == 0)
        {
            continue;
        }
        if (i > 7)
        {
            break;
        }
        cout << i << " ";
    }
    cout << endl;
    return 0;
}
