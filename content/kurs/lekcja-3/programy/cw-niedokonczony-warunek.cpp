#include <iostream>
using namespace std;

int main()
{
    int zycie;
    cout << "Punkty życia: ";
    cin >> zycie;

    if (zycie > 0 && < 100)
    {
        cout << "Bohater potrzebuje leczenia." << endl;
    }
    else
    {
        cout << "Leczenie niepotrzebne." << endl;
    }
    return 0;
}
