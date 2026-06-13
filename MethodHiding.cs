using System;

public class Parent
{
    // A standard, non-virtual method
    public virtual void Speak()
    {
        Console.WriteLine("Parent says: Hello.");
    }
}

public class Child : Parent
{
    // The 'new' keyword intentionally hides the Parent's Speak method
    public void Speak()
    {
        Console.WriteLine("Child says: What's up?");
    }
}

class MethodHidingProgram
{
    static void Main()
    {
        // Scenario A: The reference type and object type are both 'Child'
        Child kid = new Child();
        kid.Speak(); 
        // Output: "Child says: What's up?" (Calls the child's method)

        // Scenario B: Method Hiding in Action!
        // The reference type is 'Parent', but the actual object in memory is 'Child'
        Parent hiddenKid = new Child();
        hiddenKid.Speak(); 
        // Output: "Parent says: Hello." (Calls the PARENT'S method!)
    }
}



/*

When Parent class wants it method to be overridden then it will using "virtual" 
keyword before the return type of the method.

When Child class wants to override the method of Parent class then it will use "override"
keyword before the return type of the method.


When Parent class wants it method to be hidden then it will not use any keyword before the 
return type of the method.

When Child class wants to hide the method of Parent class then it will use "new"
keyword before the return type of the method.

*/

